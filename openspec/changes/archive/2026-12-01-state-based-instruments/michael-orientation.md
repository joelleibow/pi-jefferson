# Orientation: state-based-instruments

Michael, 2026-11-30. This is a consult before anything is drafted. It approves nothing, and every gate still runs.

**What I read in full:**
- this change's `owner-rulings.md`, `plan-context.md`, `research-chidi.md` and `research-eleanor.md`;
- `number-modifiers/owner-rulings.md`, and that change's `design.md` (Context, D3, D4);
- every `owner-rulings.md` under `openspec/changes/archive/`;
- the source the change touches;
- taiknr's declaration and its session-start push;
- Joel's live configuration and his `settings.json`.

**What I measured,** in a throwaway clone at 78ce638 that I have since removed:
- `pnpm test` passed 915 of 915, and `pnpm typecheck` was clean;
- three probes, named in §3.

There is no ticket. The proposal is R1.

---

## 1. The decisions that bind this change

### Joel's rulings

- **R1 (this change, 2026-11-30).** For any provider value that represents a Boolean state, a user may write an `active` format and an `inactive` format. The most recent value the provider gave decides which one displays: `active` for true, `inactive` for false. This holds for every such value from every provider. The names are Joel's.
- **R2 (this change), carrying `number-modifiers` R13 (2026-11-29).** Joel: *"i don't want any change necessary on providers."* No change is needed in taiknr or any other provider. A Boolean is recognised by the rule R13 records: a variable whose name is a field its extension declared `"boolean"` is a Boolean. R13 also says *"A provider may drop the number on its own, but nothing requires it."*
- **`number-modifiers` R4.** *"That's not a number. It's a Boolean."*
- **`number-modifiers` R14, and custom-instruments 2026-11-30.** The `/jefferson` tables keep their layout: one table per namespace, with `Variable` / `Shows` columns, where `Shows` is the variable's current text.
- **bar-thresholds, 2026-11-25:**
  - *"State is anything that a user can change in the instrument's config."*
  - *"A key means the same thing inside a threshold as outside."*
  - *"Thresholds shouldn't have any awareness of one another. Everything is top-level or default if the threshold state doesn't include it."*
  - A provider's instrument opts in to user options through `options`: *"That's exactly it."*
  - *"unknown is always 0"*, said of the percentage a threshold compares.
- **custom-instruments, 2026-11-30, Q2.** The option Joel took: an instrument that draws `$bar(x)` takes thresholds and they watch `x`, and thresholds on an instrument with no bar reject the settings. No separate setting names what thresholds watch.
- **extensions-provide-instruments, 2026-11-15 and 2026-11-16:**
  - J1(b): a fault in a provided instrument refuses that instrument alone, and Jefferson's own instruments keep whole-document rejection.
  - The contract is types only.
  - *"Anything a Jefferson instrument can do is open to extension authors."*
  - *"We shouldn't be coupling variables together like that in any way"* (ADR 0020).
  - The spinner is a later change: *"data can include bools like `working = true`"*, and this work *"must not build the spinner"*.
  - Users never read "entry".
  - Markdown is not hard-wrapped.
  - User-facing docs get the editorial pass on Opus 5.5 with what-the-fork, my-voice and clear-prose.
- **theme-colours, 2026-11-24.** A colour written in the format beats the variable's own colour, and a reserved word keeps its meaning.
- **label-gap and default-labels, 2026-11-07.** A label gets one gap, outer whitespace is trimmed, and `""` removes the label.
- **Vocabulary (2026-11-03, 2026-11-15, 2026-11-16; ADR 0015).** Users read "row" and "instrument", never "cell", "entry", "module" or "widget".
- **Process:**
  - Joel's `~/.pi/agent/pi-jefferson.json` is never edited by a task, and any check that needs a configuration uses a scratch agent directory (2026-11-06).
  - His live observation comes before the archive, and the merge waits for his go (2026-11-08).
  - Breaks are cheap before 1.0.

### What passed review (`number-modifiers`, unmerged; this branch stacks on it)

- **Design D4.** The Boolean answer has one home: the adapter `adaptProvidedVariables`. It reads the field store live, through the listener's closure (`registration-listener.ts:308-310`). The format language imports no `data/`, and `registration.ts` does not change.
- **Design D3.** A Boolean is asked about first, and its number is never formatted.
- **Spec deltas:**
  - `instrument-registration`, "A variable named for a boolean field counts as a Boolean". This is not limited to variables that carry a number.
  - `statusline`, "A Boolean is not a number", including "A bar of a flag".

### Standing records leaned on (records, not proofs)

- **ADR 0012.** A user overrides a composed variable's text "in the instrument's own options", and a kind's text is plain.
- **ADR 0020 and ADR 0022.** Only a variable the format names can blank an instrument, judged against the state in force, which is chosen first.
- **ADR 0026.** A definition takes `OFFERED_OPTIONS` and must write a `format` (`configuration.ts:173`).
- **AGENTS.md:**
  - `OFFERED_OPTIONS` is the one list of keys.
  - Threshold rules live in `thresholds.ts`.
  - The width-0 rule.
  - Erasable TypeScript only.
  - Strings must hold on Node 22 and on Node 26.

---

## 2. What this change must not touch or foreclose

- **taiknr and every other provider (R2).** taiknr declares `recallRunning: "boolean"` and a variable of that name (`jefferson-instruments-declaration.ts:34`, `:87-96`). It stays as it is.
- **The published contract.** It stays types-only, and the CI step that pins `exports["./instruments"]` stays.
- **What `number-modifiers` built.** These scenarios must still pass:
  - "A flag"
  - "A bar of a flag"
  - "A boolean field a later registration declares"
  - "A declared number is no Boolean"
  - "A variable that is no field"

  This change extends D4's single member. It does not add a second Boolean reader.
- **Composed `formats` and ADR 0012.** `active` and `inactive` must not become kinds inside `formats` (see §5).
- **Threshold semantics, and `thresholds.ts` as the one home of a rule over a `thresholds` list.**
- **`/jefferson` (R14).**
- **Every existing document.** A document that writes no `active` or `inactive` renders byte for byte as it does today.
- **The spinner change.** It is the next consumer of a Boolean (2026-11-15). Whatever shape lands here must not stop a visual from appearing in the text a flag picks.
- **The source layout.** The work belongs in files that already exist (`format.ts`, `instrument-binding.ts`, `configuration.ts`, `instrument.ts`, `instrument-contract.ts`, `variable.ts`, `registration-listener.ts`). A new grouping directory needs the layout spec's justification.

---

## 3. The traps

1. **Measured: at the join, a flag is not yet a Boolean.**
   - `applyRegistration` calls `registry.accept` before `fields.declare` (`registration-listener.ts:544-545`).
   - `accept` runs the extension's watches synchronously (`registration.ts:93-108`). Those watches are the configuration's join, which re-runs `settingsFor` (`configuration.ts:825-828`, `:843`, `:870`).
   - My probe used the real listener, registry and field store. Inside taiknr's extension watch, `isBoolean` answered `false` and `declaredType` answered `undefined`. After the registration landed, it answered `true`.
   - So any check that asks "does this instrument name a flag?" refuses `active` on the first registration, whenever the document was read before taiknr registered.
   - Joel's `settings.json` lists `pi-jefferson` (line 31) before `taiknr` (line 33). If pi runs `session_start` handlers in that order (I did not check this), his own `recallState` is held and joined in exactly this order.
   - In my clone, swapping the two lines made the probe answer `true` at the join, and all 915 tests stayed green. That is evidence the fix is feasible, not a chosen fix. The design picks the route and tests both load orders.
2. **Measured: a flag with no `number` is not recognised.** `isBoolean` is set only inside the `number` branch (`instrument-binding.ts:275-276`). A variable named for a boolean field that carries no `number` got no member in my probe. R13 lets a provider drop the number, and R1 covers every provider's flag, so recognition must move out of that branch. A composed variable must stay excluded, as the `continue` at `:242-258` keeps it today.
3. **Measured: deltas against `number-modifiers`' requirements.** I wrote a MODIFIED delta for "A variable named for a boolean field counts as a Boolean". `openspec validate --strict` (2.1.1) passed it, but `openspec archive` refused it ("not found"), because that requirement exists only in the unarchived change. Either `number-modifiers` archives first, or this change's deltas only ADD.
4. **The value comes from the field store, not from the variable.**
   - R1 says "the most recent value the provider gave". That is the field's latest report: `fields.view(extension)[name]`.
   - `checkReport` guarantees it is a boolean or `undefined` (`provider-fields.ts:80-88`, `:99-101`).
   - The variable's text and number are provider code: they can throw, and the number is optional.
   - Reading the field runs no provider code, so it needs no guard. The `containProvided.fills` comment, "the only provider code reached is the number that chooses the state", stays true only if this holds.
5. **No value is not false.** The view keeps an unreported field as `undefined`. taiknr reports `false` at its own session start (`jefferson-session-start.ts:32-33`), so the gap is short for taiknr, but it exists, and another provider may never send a first value.
6. **The one inspector.** `inspectFormats` (`format.ts:767`) is where every rule asks "do the formats name a variable?". Whatever formats `active` and `inactive` add must join it, and must join the state lists in `settingsFor` and `instrumentBindings`. Otherwise these miss them:
   - `names`, which the notice gate reads (`configuration.ts`, "namesNotice");
   - `namespaces`, which `containProvided` reads;
   - the second-bar check;
   - the composed-variable check.
7. **The list of option names lives in two places.** The contract's `options` union (`instrument-contract.ts:57`) is written by hand beside `OFFERED_OPTIONS` (`instrument.ts:40`), and `tests/registration.test.ts:2327` hard-codes it a third time. No test ties them together.
8. **Threshold layering.** `layerThreshold` replaces anything that is not a record (`thresholds.ts:54`). By Joel's 2026-11-25 rule, a threshold takes from the top level every key it leaves out. Under reading B in §4, a threshold that writes only `format`, under a top-level `active`/`inactive`, shows that format only while the flag has no value. The design states this and tests it.
9. **Choosing once per sample.** `atSample` caches one outcome per sample. A flag's reading joins that cache, so `fills` and `render` agree within a sample. The width-0 rule (AGENTS.md item 4) applies to every format the flag can pick.
10. **Measured, and it only matters under reading A.** Dropping a coloured text into a variable's place lets an outer mutation corrupt it. lodash `toUpper("\x1b[33mdeciding\x1b[39m")` returned `\x1b[33MDECIDING\x1b[39M`. A capital `M` ends a different control sequence. That is why a kind's text is plain today.
11. **Word collision in the docs.** One threshold object can hold both `activeAt` (the percentage it applies from) and `active` (the format for a true flag). The docs must keep the two apart.

---

## 4. The question only Joel can answer

### What a written `active` or `inactive` replaces: the flag's word, or the instrument's whole text

**Where it comes from.** R1 says a user "may write an `active` format and an `inactive` format", and the latest value "decides which one displays". It does not say where the chosen one displays.

Both readings use the same two keys beside `format`. For Joel's `recallState` as it is today (`"label": "Recall:"`, `"format": "$taiknr.recallRunning"`), both take the same JSON and render the same: `Recall: deciding` / `Recall: idle`, in his words. They differ once the format holds anything besides the flag.

**A. The flag's word only.** The chosen text appears where the format writes `$taiknr.recallRunning`. The rest of the format stays.

Where it goes wrong:
1. Joel writes `"format": "$taiknr.recallRunning · $taiknr.recallIds ids"`, `"active": "deciding"` and `"inactive": "idle"`, because he wants the ids shown only while recall runs.
2. While recall is idle, the row reads `Recall: idle · 0 ids`. No setting removes `· 0 ids` while idle. He has to split it into a second instrument.
3. He writes `"active": "deciding|warning"` to colour the word while recall runs. Jefferson then has two choices:
   - refuse it, as it refuses a colour in a notice's text today;
   - build a new way to put coloured text inside another variable's place (§3, trap 10).

Before taiknr reports a value, the row shows the flag's own text. For taiknr that is nothing, so the instrument shows nothing, label included.

**B. The instrument's whole text.** The chosen format renders instead of `format`. `format` renders while the flag has no value yet.

Where it goes wrong:
1. Joel writes the same format, with `"active": "deciding"` and `"inactive": "idle"`, expecting only the word to change.
2. While recall runs, the row reads `Recall: deciding`, and the ids are gone. To keep them he writes `"active": "deciding · $taiknr.recallIds ids"`.
3. On an instrument with a bar, a user writes top-level `active` and `inactive`, plus a threshold at 90 that writes only a `format`. At 95% with the flag true, the row shows the top-level `active`. The threshold's format shows only before the flag has a value. To change the text at 90%, the user writes `active` and `inactive` inside that threshold too.

Before taiknr reports a value, the row shows `format`.

**My pick: B.**
- **It reads R1 literally.** "Formats that are displayed": a format is "the text the instrument renders" (`docs/instruments.md:66`).
- **Other status bars that name their states do the same** (`research-chidi.md` §1, §4, §5). In Waybar's `format-<state>`, Polybar's `format-connected` / `format-disconnected`, i3status's `format_up` / `format_down` and Starship's per-state strings, each state is a whole format that can carry its own colour, and the base format is the fallback.
- **It needs nothing new.**
  - A colour per state is just `deciding|warning`.
  - A bar, or a later spinner, can sit in `active`.
  - The binding already picks one state per sample for thresholds. B adds a second picker beside it, where A needs a new way to put one text inside another.
- **The cost:** text the two states share is written twice. The label carries the common part.

**Already answered. Not to be asked:**
- **Whether taiknr or any provider changes.** No (R2, and `number-modifiers` R13).
- **Whether a flag counts as a number, so that "unknown is always 0" would show `inactive` before the first value.** No (R4: *"It's not a number"*).
- **Whether `/jefferson` shows the user's words or a state column.** No. The tables keep their layout (R14).
- **The two names.** `active` and `inactive` (R1).
- The rest is settled in §5.

---

## 5. What is settled, and what stays open

### Settled by evidence or a ruling (the council confirms these; it does not reopen them)

1. **Where a user writes them: on the instrument, not once per variable for the whole document.**
   - Every user setting lives in an instrument's settings (2026-11-05: *"Each instrument is configured once by name"*).
   - The nearest precedent is a composed variable's text. It belongs to the variable, but the user overrides it "in the instrument's own options" (ADR 0012, ADR 0023).
   - Replacing a flag's words across the whole document would make `/jefferson`'s `Shows` disagree with the rows (R14).
2. **They are two keys beside `format`, not kinds inside `formats`.**
   - `formats` holds the kinds of one composed variable, and an instrument may name at most one (`second-composed`). So `$notice` and a flag in the same instrument would collide in one map.
   - A kind's text is plain (ADR 0012), so `"deciding|warning"` would be refused.
3. **Each key's value is a format string, not a settings object.**
   - R1 says "formats".
   - A colour per state goes in the format itself (2026-11-24).
   - The deletion test: a per-state `label` or `style` has no ruling behind it.
4. **Which values count.**
   - A provider's text variable named for a field the provider declared boolean counts, with or without a `number` (R13; the spec in §1).
   - A composed variable never counts.
   - None of Jefferson's own variables counts. `components/variables/` has none.
   - A boolean field read only by a variable with a different name cannot be reached. `number-modifiers` accepted the same limit for number modifiers (its `design.md`, Risks row on line 484).
5. **The value is the field's latest report (R1; trap 4).** A provider that stops reporting leaves its last value in force. R1 says "most recent", and no ruling asks for staleness.
6. **When the flag has no value, neither format displays.**
   - R1 decides by the value, so with no value it decides nothing.
   - R4 keeps "unknown is always 0" away from a flag.
   - The instrument then renders as if the two keys were absent ("the top-level settings apply when none does", `docs/configuration.md:177`, resting on 2026-11-25). Under B that is `format`. Under A it is the flag's own text.
7. **Writing only one is fine.** The other state renders as in point 6. R1 does not require both, and *"Everything is top-level or default if the threshold state doesn't include it"* (2026-11-25).
8. **Refusals follow the precedent, on the existing channels (J1(b)):**
   - `active` or `inactive` where no format of the instrument names a flag is refused, as `thresholds` without a bar and `formats` without a composed variable are refused (`configuration.ts:455`, `:487`; custom-instruments Q2).
   - Two different flags across an instrument's formats is refused, like a second bar.
   - No key names the flag. The flag is the one the formats name (custom-instruments Q2).
9. **Inside a threshold.** Both keys are allowed there, and they layer like `format` does (*"A key means the same thing inside a threshold as outside"*; trap 8).
10. **A provider's own instrument takes the two keys only if its author opts in, as `formats`, `thresholds` and `fill` already work** (2026-11-25 opt-in; 2026-11-16 "Providers get what Jefferson's instruments get"). `OFFERED_OPTIONS` and the contract's union widen together (trap 7).

    This keeps R2: no provider has to change.
    - taiknr declares no instrument.
    - Every provider flag can be reached through a document's own instrument, or through one of Jefferson's, which is how Joel's `recallState` works today.

    I weighed the deletion test: a user can already replace `format` on a provider's instrument, so opting in protects nothing. Joel kept the opt-in for exactly that kind of key anyway, and the opt-in is his ruling.
11. **When classification can change.** The pick reads the flag live at every render (D4). The load-time key check runs once, at the read or at the join. A flag whose field only a later registration declares can be refused at the join, and the design names that edge. The join-order bug in trap 1 is a separate defect and gets fixed.
12. **`/jefferson`, the bar and number modifiers on a flag are unchanged** (R14; the `number-modifiers` scenarios).
13. **A definition still writes a `format`** (ADR 0026; `configuration.ts:173`).

### Open for the council and the design

- How the binding is shaped once Joel answers §4:
  - under B: threshold states × three formats, the cache once per sample, and `fills`;
  - under A: how the chosen text reaches the flag's place.
- How D4's one member also answers the flag's value, outside the `number` branch, so there is still no second reader.
- The route for trap 1: reorder the two calls, or another route. Whichever it is, it is tested with Jefferson loading first and with Jefferson loading second.
- The refusal wording and fault kinds.
- How the contract's union widens.
- Whether this change's deltas only ADD, or wait for `number-modifiers` to archive (trap 3).
- In the docs pass: an ADR for why a flag picks a format and why no value is not false, plus the user docs. None of this blocks the feature.

### Prototypes

None requested.
- Trap 1, the one mechanism question, is measured, and the fix shown there passed the full suite.
- §4 is a product contract, not a build question.
- B reuses how thresholds already pick a state.

---

## What this pass did not cover

- **Unchecked:** whether pi runs `session_start` handlers in the order `settings.json` lists packages (trap 1's link to Joel's own setup).
- **Not read in full:** every test file and every `docs/` page. I checked the research reports' cited lines only where a claim here depends on them.
- **Relied on later gates:** checking the design's binding shape against trap 6 (the one inspector) and trap 9 (once per sample), and running Joel's live check from a scratch agent directory.