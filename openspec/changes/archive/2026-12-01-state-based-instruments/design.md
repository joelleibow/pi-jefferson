# Design

## Context

`proposal.md` states why the change exists; this document states how it is built, where every piece
lives, and what it costs. Every behaviour a user or an extension author can observe is in
`specs/statusline/spec.md`, which this document does not restate.

**What already works, and is reused as it stands.**

- **A provider can declare a field's type.** `number-modifiers` (unmerged; this branch stacks on it)
  makes a variable named for a field its extension declared `"boolean"` a Boolean: the adapter
  `adaptProvidedVariables` sets `variable.isBoolean`, reading the one field store live through a
  closure the listener hands it, and the format language asks that member before it asks a number
  (`number-modifiers` design D4 and D3; `registration-listener.ts:308-310`; `format.ts:683`;
  `instrument-binding.ts:272-286`). No second Boolean reader exists.
- **taiknr is the flag this exists for.** It declares `recallRunning: "boolean"` and a variable of
  that name that words true `deciding` and false `idle` (`research-eleanor.md` §7). The words are the
  provider's today; Joel ruled that the user writes them instead (`owner-rulings.md`, R1), and that no
  provider changes to allow it (R2).
- **One inspector answers "do the formats name a variable?"** `inspectFormats` (`format.ts:767`) is
  the single home of an instrument's `names`, its `bar` and its `composed`, and it raises the
  second-bar and second-composed faults (`research-eleanor.md` §4; `michael-orientation.md` trap 6).
- **The settings path already has two refusal channels.** `own` is the channel the instrument's kind
  takes, whatever its formats name: the whole document for one of Jefferson's own instruments and for
  a definition, that instrument alone for a provided one, and every fault judged from the parse alone
  takes it (`configuration.ts:417-421`). `channel` is the one a check that turns on an extension's
  registration takes: the same as `own` where no format names an extension's variable, that instrument
  alone where one does (`:422`), and `second-composed` (`:470`) and `formats` without a composed
  variable (`:487`) take it. A refusal on the document channel at the read rejects the document: the
  default row renders, and one warning names the instrument and the key (`:595`). A refusal on the
  instrument channel at the read, and every refusal at the join whatever its channel, refuses that
  instrument alone: its rows render `blank`, one warning reaches the ledger, and the rest of the
  document renders (`:597`, `:829-833`). The living statusline requirement "A provider's variable is
  checked when both are in hand" states the same rule, as `michael-council-rulings.md` ruling 1 records
  it.
- **A state is chosen once per sample.** `atSample` (`instrument-binding.ts:414-440`) picks the state
  from the bar's number before any text is resolved, and each state is the top level layered with one
  threshold (`:350-353`). `layerThreshold` replaces a value that is not a record whole
  (`thresholds.ts:48-61`), so a string key is inherited from the top level unless the threshold writes
  it.
- **An offered key has two homes and one hand-kept copy.** `OFFERED_OPTIONS`
  (`components/instruments/instrument.ts:40`), the contract's `options` union
  (`instrument-contract.ts:58`) and a hard-coded list at `tests/registration.test.ts:2327`
  (`michael-orientation.md` trap 7).
- **The join runs once.** `registry.accept` runs the extension's watches once and drops them
  (`registration.ts:93-112`; ADR 0019), and the configuration's join re-runs `settingsFor`
  (`configuration.ts:825-828`, `:843`, `:870`).

**Two defects this change must repair on its way** (both measured by `michael-orientation.md` §3).

1. **At the join, a flag is not yet a Boolean.** `applyRegistration` calls `registry.accept` before
   `fields.declare` (`registration-listener.ts:544-545`), so the join's check answers "no flag" for
   the registration that just landed. Michael measured this with the real listener, registry and field
   store, and measured that swapping the two statements keeps `pnpm test` at 915/915 with a clean
   `pnpm typecheck`.
2. **A flag with no number is not recognised.** `isBoolean` is set only inside the `number` branch
   (`instrument-binding.ts:275-276`), though R13 lets a provider drop a number and R1 covers every
   provider's flag.

**What binds the shape.**

- No provider changes (R2), the published contract stays types only and CI's export pin stays
  (`michael-orientation.md` §2).
- A document that writes neither key renders byte for byte as it does today (§2), so the one-flag
  limit applies only where a key is written (`michael-council-rulings.md` ruling 2).
- The deltas ADD only, so the change archives whether or not `number-modifiers` has (trap 3).
- No new grouping directory, no new dependency (trap 2 of §2 of the orientation; `proposal.md`
  Impact).
- The extension has no logger; its only `console.error` is the registration drain
  (`registration-listener.ts:599`), so a refusal's observable record is its warning and its fault kind
  (`michael-council-rulings.md` ruling 14).
- This branch stacks on `number-modifiers`, whose D3 and D4 bind wherever this change touches a
  Boolean, and whose five scenarios (`michael-orientation.md` §2) must keep passing.

## Goals / Non-Goals

**Goals:**

- An instrument's `active` and `inactive` are formats in the language's sense, held beside `format` in
  every state, and each is refused by the same checks `format` is refused by, on the same channels
  (D1, D5).
- The most recent value the provider reported picks the text, once per sample, from the field store and
  never from the variable's text or number (D2, D3).
- One home answers "is this variable a flag" and one answers "what did the provider last report"; both
  are the adapter's, the member moves out of the `number` branch, and `format.ts` and
  `configuration.ts` read neither `data/` nor the field store (D3).
- The flag the settings check accepts is the flag the render reads, by construction, in both load
  orders (D4, D8).
- Every instrument-wide reader fixed at the read or at the bind spans the three formats of every
  state, and each format's own readers are bound with it (D7).
- The offered keys and the contract's option list are one set, tied at compile time (D9).
- One record outlives the change: an ADR for why a reported Boolean picks a format and why no report
  is not false (D10).

**Non-Goals:**

- No third format for "not yet known", and no rule that ages a value out (`proposal.md`; R1 gives two
  keys and "most recent" decides).
- No key that names the flag, and no state format chosen once for the whole document
  (`michael-orientation.md` §5 points 1 and 8).
- No per-state label, style or settings object: a state's colour is written in its format
  (`michael-orientation.md` §5 point 3; ADR 0021).
- No change in `/jefferson`, whose tables keep their layout and whose `Shows` column keeps the
  variable's own text (`number-modifiers` R14; spec "A flag's Shows line stays the variable's own
  text").
- No provider change, no change to the published contract's types beyond the `options` union, no new
  fault channel, no logger, no new dependency, no new source file (D9, D10; `proposal.md` Impact).
- No re-run of the join on later registrations: ADR 0019's one-shot join stands, and a field only a
  later registration declares is the edge D5 names.
- The provider spinner, which is the next consumer of a Boolean, is a later change
  (2026-11-15; `proposal.md`).

## Module & File Placement

Every file below already exists. The one responsibility each owns is the one it owns today; this
change widens what that responsibility is fed, not what it is.

| File | Change | The one responsibility it owns, and what this change adds to it |
|---|---|---|
| `extensions/jefferson/format.ts` | modified | The format language. `inspectFormats` walks each state's three formats — `format`, `active`, `inactive` — so `names` aggregates all of them and the second-bar and second-composed faults count across them (D7). `resolveFormat` does not change: it still renders the one segment list it is handed, and it still reads the Boolean member before a number (`format.ts:683`), now with no argument (D3). `StateFormats<F>` and `stateFormats` are added beside `inspectFormats`: a state's three formats, and the one order every instrument-wide reader walks them in (D4). |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | modified | The provided-variable adapter and the bound render. `adaptProvidedVariables` moves the Boolean member out of the `number` branch and sets it on every adapted variable, and sets the one member that answers the field's latest report (D3). `instrumentBindings` binds each state's three formats through `bindState`, each a `BoundState` of its own (D2), and `atSample` picks the flag's format after the state is chosen and before any text resolves, once per sample, and takes the sample's `fills` from the picked format (D2). `readsBar` spans every state's three formats through `stateFormats` (D4, D7), and `topLevelFills` stays the top level's `format`'s (D7). `ConfiguredInstrument` gains `active`, `inactive` and `flag`, and `InstrumentSettings` omits `flag` (D1, D4). |
| `extensions/jefferson/configuration.ts` | modified | The document's settings surface. It reads and validates the two keys in the top level and in every threshold, through the same foreground check `format` takes (D1); it settles the instrument's flag once, at the read or at the join, and hands it to `instrumentBindings` as `ConfiguredInstrument.flag` (D4); it judges the flag check on `channel`, as the composed check for `formats` is judged (D5, Context); it carries the three new fault kinds and their sentences (D5); `drawsBar`, `pending`, `namespaces` and `providerNameFault` are computed over `stateFormats` of its state list (D4, D7). |
| `extensions/jefferson/components/variables/variable.ts` | modified | The variable model. `isBoolean` loses the `Readings` parameter it never used, so one member answers "is this a flag" where no reading exists, and one optional member is added for the field's latest reported value (D3). |
| `extensions/jefferson/registration-listener.ts` | modified | The bus boundary. `fields.declare` runs before `registry.accept`, so the join the registration triggers sees that registration's field declarations (D8). Nothing else here changes: the field-type closure and the live view already reach the adapter (`:308-310`). |
| `extensions/jefferson/components/instruments/instrument.ts` | modified | Each instrument's declaration. `OFFERED_OPTIONS` gains `active` and `inactive` (D1, D9). The comment above it was corrected with the code. |
| `extensions/jefferson/instrument-contract.ts` | modified | The published contract. The `options` union gains the same two names and nothing else does; the file stays types only (D9). |
| `tests/registration.test.ts` | modified | Which keys a declaration may offer, and which variables are flags. The compile-time tie replaces the hard-coded copy at `:2327` (D9), the two load orders drive the real listener, registry and field store (D4, D8), and the later-declared boolean field, the second flag a later registration declares and the opt-in cases sit beside them (D5). Every test here that proves the settings check reads a document, so it runs through `harness()`, `useTempAgentDir` and `writeAgentDocument`, as `registeredRow` does (`:1238-1258`). This covers the two load orders, the later-declared boolean field, and the second flag a later registration declares. `harness()` binds the real extension, whose startup composes the real listener, registry and field store (`startup.ts:43-51`).<br>- A registration that arrives before the read is emitted before `h.start`.<br>- A registration that arrives after the read, the second one included, is emitted from `afterSessionStart` (`tests/session-harness.ts:72-76`), which runs after the document is read.<br>- Each test asserts `line(session)`, and `session.notified` after `settle()`.<br>A second registration carries only `fields` and `instruments: []`, as in "a boolean field a later registration declares applies from the next render" (`:3798-3809`). That test is cited for its registration's shape only: its `liveProvider()` never reads a document, so it cannot reach the check. Michael measured this path at 78ce638. With a refusal at the join after the read, followed by a second registration that carries only fields, the row rendered the placeholder and `session.notified` held exactly one warning. A regression test, "a bar only a threshold draws keeps the top level's fallback when choosing the state throws", asserts the line is `Cost: $0.000` (D7). A test, 'a composed variable only `active` names renders its composed text', uses `useTempAgentDir`, `writeAgentDocument`, `harness` and `line` as that regression test does, with an `instruments` block configuring `model` as the configuration test above does, and the registration of 'A6 a provided composed format renders the selected text' (`:1466-1486`) plus a `working` variable, and asserts `line(session)` is `Working on 3` (D2). |
| `tests/configuration.test.ts` | modified | The settings surface's acceptances and refusals: the two keys in the top level and in thresholds, the flag check on both channels, the definition held for a registration, a state's bar taking `thresholds` and `fill`, and both load orders end to end (D1, D5, D6). A test beside the flag-check refusals carries 'A key in a threshold the reader drops': `context` with the format `$contextPercent $bar(contextPercent)` and `thresholds: [{"activeAt": 150, "active": "hot"}]`, accepted, with no warning naming `active` (D5). A test, "a state's `$timed(notice, 8)` shows the notice", is built like 'A custom instrument naming the notice' (`tests/configuration.test.ts:1974-1987`) through `readWithProvider` (`:1724-1744`): a `taiknr.working` variable carrying D3's `isBoolean: () => true` and `booleanValue: () => true`, the document `instruments: {llm: {label: "", format: "$taiknr.working", active: "$timed(notice, 8) deciding"}}` over rows `[[{instrument: "llm"}]]`, and three assertions — `configuration.namesNotice` is true, the row's render at `sampledAt` 4_000 with a `miss` notice is the notice's `warning`-styled text followed by ` deciding`, and at 8_000 it is `deciding` (D2). |
| `tests/format.test.ts` | modified | The format language. The inspector over three formats per state, a second bar and a second composed variable across states, and a state's format rendering the same text at width 0 and at width 200 (D1, D7). |
| `tests/instrument.test.ts` | modified | The binding-level tests that build a bound instrument from a configured map, driving `instrumentBindings` as `:98` and `:464-534` do (D2; critic-CR-06). `:109` compares each declaration's options with `OFFERED_OPTIONS` itself, so it holds the widened constant with no edit (measured). The width-0 comparison across shipped instruments stays as the proof that no shipped text depends on the width. |
| `tests/jefferson.test.ts` | modified | The export pin. `format.ts`'s pinned list gains `stateFormats` (D4), and the pin test fails on the new export until that line is added (measured). `:310` pins `instrument.ts`'s export names, not the members of `OFFERED_OPTIONS`, so it holds the widened constant with no edit (measured). It also gains one test driving `/jefferson` through the harness while a document writes `active`, asserting that the flag's `Shows` line is the variable's own text and that the `$taiknr` table keeps its `Variable  Shows` header (spec "A flag's Shows line stays the variable's own text"). |

**Why no new file.** Each of the four responsibilities this change touches already has a home the
layout spec names. Picking one of an instrument's formats by a reported value is part of building the
bound render, which `instrument-binding.ts` owns; "is this variable a flag" is the format inspector's
`names` answered against the variable lookup, which `format.ts` and `configuration.ts` already hold; the
two keys are settings, which `configuration.ts` owns; the offered names are declarations and a contract,
which `instrument.ts` and `instrument-contract.ts` own. A new grouping directory needs the layout
spec's justification (`michael-orientation.md` §2), and nothing here provides one: no new source root,
no second host-loaded file, no new structural rule. A leaf file would take one of these reasons to
change away from the file that owns it, against the zoom-out standard's one-responsibility rule.

**Dependencies run one way.** `configuration.ts` imports `format.ts`, `thresholds.ts` and
`instrument-binding.ts` and calls them; `instrument-binding.ts` imports `format.ts` and the variable
model's types and imports no settings reader; `format.ts` imports the variable model's types and no
`data/`; `data/` imports nothing outside itself and reaches the adapter only as a closure from the
listener, which `startup.ts` composes (`number-modifiers` design D4). No edge points inward from the
format language to a registration, a field store or a host package.

**Explicitly untouched, and why.**

- `extensions/jefferson/thresholds.ts`: the two keys reach the bind as `Parsed`, which `layerThreshold`
  already layers whole because every `Parsed` key is always present (D6), and ruling 14 forbids a new
  layering rule. A rule over a `thresholds` list still lives only here (AGENTS.md).
- `extensions/jefferson/registration.ts`: `accept` keeps its one-shot watches; the order moves in the
  listener (D8), and no field-type answer is added here.
- `extensions/jefferson/data/provider-fields.ts` and `data/field-value.ts`: `view()` already answers
  the latest report and `checkReport` already guarantees a boolean or nothing, and the declared-type
  reader is `number-modifiers`'.
- `extensions/jefferson/startup.ts`: the document is read and the listener composed elsewhere, and the
  `Configuration` the reader returns carries nothing new.
- `extensions/jefferson/shipped.ts`, every datum group under `components/variables/`,
  `components/visuals/`, `variables-report.ts` (`/jefferson`'s tables, R14), `package.json`,
  `tsconfig.json`, `.github/workflows/`, and the export `pi-jefferson/instruments`.

## Decisions

### D1. Two keys per state, parsed as formats, held in the state list beside `format`

An instrument's state becomes three parsed formats: `format`, `active` and `inactive`. The top level
is one state; each threshold is a state layered on it, and a threshold's own `format`, `active` or
`inactive` stands whole in its state (D6). Each key's value is parsed by the same call that parses
`format`, with the same foreground check built from a live theme, and takes the same trimming and the
same unknown-name rule. A definition still writes a `format`: the two keys never stand in for it (ADR
0026; spec "A definition still writes a format").

**What the read hands the binding.** `ConfiguredInstrument` (`instrument-binding.ts:48-62`) gains
`active?: Parsed` and `inactive?: Parsed` beside `parsed`. Each is the read's parse of that key where a
settings object writes it, and is absent where it does not. `InstrumentSettings` keeps them, so a
threshold's settings carry the keys that threshold writes. `settingsFor` does not copy the top level's
two keys into a threshold's settings, as it copies `parsed` (`configuration.ts:522`). A threshold that
leaves one out carries none, and the binding's `layerThreshold` supplies the top level's (D6).

*Alternatives.* A kind inside `formats` collides with the one composed variable an instrument may name
and would make a state's text plain, so `deciding|warning` would be refused (ADR 0012;
`michael-orientation.md` §5 point 2). A settings object per state, `{"active": {"fg": "warning"}}`,
has no ruling behind it and would need a per-state label and style beside it — the deletion test fails
(§5 point 3). A state map written once for the whole document would make `/jefferson`'s `Shows` column
disagree with the rows (§5 point 1, R14).

### D2. The pick sits inside `atSample`, once per sample, and the picked format decides `fills`

The order inside a sample is: the bar's number chooses and layers the state (unchanged); the flag's
latest value is read once; and the state's bound format is picked as the spec's "Inside a threshold the
two keys layer as format does" states. The outcome joins the sample's cache, so every placement in a
sample renders the same text, and the sample's `fills` comes from the picked format as a threshold's
format already decides it.

**The bound shape.** Each state (the top level, and each honoured threshold layered on it) binds each
of its three formats through `bindState` (`instrument-binding.ts:365-397`), with that state's settings:
`format` as today (its own parse, else the top level's, else the declaration's default), and `active`
and `inactive` where the layered state carries them. Each is a `BoundState` of its own, with its own
segments, label and gap, composed choice and kind texts (`composes`, `plain`), and `fills`, as living
statusline 'Each honoured state is bound as an instrument is' requires of a state. That requirement's
cap of five bound states counts states, the top level and four honoured thresholds (`bar-thresholds`
design, Module & File Placement), and it still holds. Each state now binds up to three formats, so an
instrument holds at most fifteen `BoundState` values. The comment on `BoundState` that says at most
five exist (`instrument-binding.ts:64-67`) changes to say at most three per state. This is needed
because `composes` is worked out from the one format `bindState` is handed (`:376`), and a composed
variable's text reaches a format only as `preResolved` (`:463`; `format.ts:623-627`). The sample's
`Outcome` carries the picked `BoundState` where it carries the state's one today, and `fills` and
`render` read it as they read the state's now.

The value is read once per sample and not once per placement, and never per width, so the width-0 rule
(AGENTS.md item 4) holds: nothing a state's text contains may depend on the width unless it fills.

*Alternatives.* Picking after `resolveFormat` would resolve the top-level text and throw it away, and
would need the bar's number read even when the picked text draws no bar. A second binding over the same
settings would break the one-pick-per-sample rule the spec's two scenarios pin. Picking at the render
seam outside `atSample` would let `fills` and the text disagree within a sample
(`michael-orientation.md` trap 9).

### D3. One member asks "is this a flag", one answers "what did the provider last report", and both are the adapter's

Both members live on the variable model (`components/variables/variable.ts`) and are set by
`adaptProvidedVariables` and nowhere else, which is what ruling 14 calls "D4's rule is one home, not one
member":

| Member | Type | Answers | Read by |
|---|---|---|---|
| `isBoolean` | `isBoolean?: () => boolean` (was `isBoolean?: (readings: Readings) => boolean`) | whether this extension now declares a boolean field of this variable's name | `format.ts:683`, and the settings path's flag check (D4) |
| `booleanValue` | `booleanValue?: () => boolean \| undefined` | the latest value the provider reported for that field, or nothing before the first report | the binding's `atSample` (D2) |

Three properties make this work.

- **The Boolean member loses a parameter it never used.** The adapter ignores its argument today
  (`instrument-binding.ts:276`, as ruling 14 records), and a load-time check holds no `Readings`
  (`michael-council-rulings.md`'s C5 finding). Dropping the parameter is what lets one member answer
  both callers; `format.ts`'s call site drops its argument.
- **The member moves out of the `number` branch.** R13 lets a provider drop a number and R1 covers every
  provider's flag, so recognition cannot sit where only numbered variables pass
  (`michael-orientation.md` trap 2). A composed variable stays excluded, as the walk's `continue` keeps
  it today, and no Jefferson variable is adapted at all.
- **The value comes from the field store, never from the variable.** R1 says "the most recent value the
  provider gave", which is the field's latest report: `checkReport` already guarantees a boolean or
  nothing (`provider-fields.ts:76-84`; `michael-orientation.md` trap 4). Reading it runs no provider
  code, so `containProvided.fills`'s promise that the only provider code reached is the number that
  chooses the state stays true, and a flag whose text resolver would throw still picks correctly (spec
  "The provider's own text is not consulted").

*Alternatives.* A second member for the load-time check would put two members on one question and let
the render ask the wrong one. A field-type reader in `format.ts` or `configuration.ts` inverts the
dependency `number-modifiers` D4 forbids and makes the format language hold a field-type concept.
Freezing the answer into the variable at accept time is wrong for the reason D4 gives: variables are
stored only on an extension's first accepted registration, so a field a later registration declares
would never apply.

### D4. The settings path settles the instrument's flag once and hands the name to the binding, which never re-derives it

`settingsFor` (`configuration.ts`), which both the read and the join already run (`:825-828`, `:843`,
`:870`), walks the instrument's `names` in the order below and asks each one the lookup it already
holds (`ConfigurationSource.variable`, `registration.ts:83`, composed at `startup.ts:154`): a known
answer whose variable's `isBoolean()` is true is a flag; a name whose namespace has not registered
leaves the instrument pending, so the check runs at the join, exactly as the composed check for
`formats` waits today; a known variable that is no flag is no flag. The answer is one full name per
instrument — or none, or the second one that refuses it — and that name is `ConfiguredInstrument.flag`,
a `string` set only where D5's step 4 runs. So it is absent, and the binding reads no value, when a
document writes neither key or writes one only in a threshold the reader drops. `InstrumentSettings`
becomes `Omit<ConfiguredInstrument, "thresholds" | "flag">` (`instrument-binding.ts:41`), because the
flag belongs to the instrument and not to a state.

**The walk's order.** The inspector's `names` is a merged list that keeps no key, so the order is
stated here, once:

- the instrument's formats, in the order the inspector receives them: the top level first, then each
  honoured threshold from the lowest `activeAt` (`readThresholds` returns them sorted,
  `thresholds.ts:113-117`);
- within each state, `format`, then `active`, then `inactive`;
- within each format, its names in the order written, each name kept at its first place
  (`format.ts:255-257`, `:772`).

In the code, this order has one home, beside the inspector whose input order it fixes. `format.ts`
exports the type `StateFormats<F = Parsed>`
(`{ readonly format: F; readonly active?: F; readonly inactive?: F }`, one state's three formats) and
the function `stateFormats<F>(states: readonly StateFormats<F>[]): F[]`, which returns a state list's
formats in this order. `configuration.ts` builds its state list as `StateFormats[]` and hands
`stateFormats(...)` to `inspectFormats` and to every reader D7 lists. `instrument-binding.ts` hands
`stateFormats(...)` of its parsed states to its own `inspectFormats` call, and asks `readsBar` over
`stateFormats(...)` of its bound states (`StateFormats<BoundState>`). Repeating the flatten in each
file would give the order two homes.

The instrument's flag is the first name in that order whose variable's `isBoolean()` is true. The
second flag is the next different name that is a flag, and the walk stops there. Steps 4 and 5 of D5
run after every check that already waits — the provider-name check (`configuration.ts:475-480`) and
the `formats` checks (`:482-526`) — just before the settings are returned (`:527`), so a fault those
checks already find keeps its warning and the walk only meets names whose answer is `known`.

This is how the spec's invariant holds without a second computation: *the flag the check accepted is
the flag the pick reads, decided from the same declarations*. The binding looks `flag` up in the
same lookup, at the same declarations, and calls its `booleanValue()`. A variable that a later
registration makes a flag never becomes the instrument's flag and never refuses it: the name was
settled when the instrument was accepted, and nothing runs the check again (Non-Goals; ADR 0019;
ruling 4).

*Alternatives.* Recomputing the flag in the binding from the same members puts two homes on one
decision, and a divergence would silently render `format` with no fault. Carrying a boolean "is a flag"
instead of the name leaves the binding to find the name again. Re-running the join on every later
registration would make the later-declared field apply at once, but it changes ADR 0019's one-shot join
for every key, and ruling 4 declines it.

### D5. The flag check takes the channel the composed check takes, and each key gets its own fault kind

The check order inside `settingsFor`, each step refusing the way its twin refuses today:

1. **The value is a string**, else that key's kind, on `own`.
2. **The value parses**, read by every rule a `format` is read by — modifiers, a theme colour, `$bar`,
   `$timed`, a form, and the unknown-name rule — else that key's kind, carrying the parser's own
   message, on `own`.

   Steps 1 and 2 run inside `values()` (`configuration.ts:301-376`), for the top level (`:378`) and for
   every threshold written (`:385-391`), before the key policy (`:443-458`), as the value checks of
   `fill` and `formats` run today. They must: `drawsBar` and the inspector read the parses (`:405-425`).
   So a provided instrument that did not opt in and writes `active: {"fg": "warning"}` is refused
   `settings-active`, and one whose `active` is a format that parses is refused `settings-option`.
   Either way that instrument alone is refused, with one warning naming it and `active`.
3. **The key is offered** — by the declaration, or by `OFFERED_OPTIONS` for a definition. A key the
   declaration does not offer refuses as today: on `own` for Jefferson's own instruments, and alone for
   a provided instrument's settings (`configuration.ts:448-451`). No new kind.
4. **The instrument names a flag**, when either key is written. This is the check that turns on whether
   a named variable is a flag, and it takes `channel` (Context), judged after the wait (D4). So `path`
   writing `active`, or a definition over `$model`, rejects the document; a key beside a provider's
   variable that is no flag, or a definition held for a provider's registration, refuses that
   instrument alone — rows `blank`, one warning naming it and the key, the rest of the document
   rendering, in either load order. Its refusal names `active` and takes `settings-active` where the
   instrument writes `active`, at the top level or in any threshold the reader honours; otherwise it
   names `inactive` and takes `settings-inactive`.
5. **At most one flag**, counted across `format`, both keys and every honoured threshold's own formats,
   and only where the instrument writes a key (ruling 2). A second flag is refused with its own kind,
   `second-flag`, on `channel` (Context), as `second-composed` (`configuration.ts:470`) and `formats`
   without a composed variable (`:487`) are. Each of these turns on what a named variable is, so each
   waits for that variable's registration. `second-bar` stays on `own` (`:428`), because a second bar
   is judged from the parse alone. Its sentence is `<subject> names two flags: $<second>`, built the
   way the second-composed sentence is.

   Steps 3 to 5 read the top level and the thresholds the reader honours, as the key policy does today
   (`statesWithKeys`, `configuration.ts:435-458`) and as D4's walk does. Steps 1 and 2 check the value
   in every threshold written, honoured or not, as `values()` does today (living "Every value inside a
   threshold is checked as a top-level value is").

**The three fault kinds and their sentences.** Two kinds, one per key, in the style of
`settings-format`, `settings-label` and `settings-fill` (`configuration.ts:315-346`), and one for the
second flag. Each sentence names the instrument, or the threshold's place, itself, because the warning
prints only the sentence (`faults.ts:32-33`; `configuration.ts:595`):

| Kind | Case | Message |
|---|---|---|
| `settings-active` | not a string | one of Jefferson's own instruments or a definition: `<place> has an active format that is not a string`, as `notAFormatSentence` words it for `format` (`:155`); a provided instrument: `<place> is configured with an active format that is not a string; it renders blank`, through `carries` as for `format` (`:313-316`) |
| | does not parse | `sayForwarded("active " + the parser's message, place)`. Every message `parseFormat` throws begins with `format ` (`formatError`, `format.ts:189-191`; `nameAt`'s subject at `:291`), and `settings-parse` forwards it whole (`configuration.ts:322`). So `format` reads `"model"'s format names a variable …`, and `active` reads `"model"'s active format names a variable Jefferson does not provide: "$recallIds"`. In a threshold it reads `instrument "model", thresholds 1: active format …`. |
| | names no flag | `sayPossessive("active needs a flag, and no variable its formats name is one")`, said of the instrument (`:287-288`) |
| `settings-inactive` | the same three | the same three sentences with `inactive` in `active`'s place |
| `second-flag` | a second, different flag | `<subject> names two flags: $<second>` |

`<place>` is the instrument, or the threshold's place phrase (`thresholdPlace`, `:238-240`) when a
threshold wrote the value; the helpers add a provided instrument's `; it renders blank` (`:275`); and
the second-flag sentence, like the second-composed one, adds nothing.

One refusal per instrument is reported, because `settingsFor` returns the first refusal it meets; so a
document wrong in both keys shows one warning, whatever the kinds (ruling 14, declining C6's
both-keys-wrong scenario). Nothing is logged: the extension has no logger, so a refusal's record is its
warning and its fault kind.

*Alternatives.* A per-instrument-kind rule for "whole document or instrument alone" was the proposal's
first phrasing and cannot hold, because every flag is an extension's variable (ruling 1, CC-01, RD-1,
C3). Never refusing a variable whose field is undeclared would let a key beside a provider variable that
is no field load silently, and would make a second flag undecidable while a field is undeclared (ruling
4, declining C2). One fault kind for both keys would report the wrong key's name. A fault kind for the
second flag based on its key would need to know which key holds it, and a name can sit in both keys or
only in a `format`; `second-flag` needs no such record.

### D6. The two keys layer exactly as `format` does, and `thresholds.ts` gains no rule

In the document both keys are strings. At the bind they are `Parsed` (D1), and `layerThreshold` merges
a record one level (`thresholds.ts:48-61`). A threshold's own `active` or `inactive` still stands whole
in its state. `Parsed` declares all four of its keys as required, `bar` as `string | undefined` and
never optional, so every parse carries all four and the threshold's parse overrides each of the top
level's. `format.ts:30-40` records that invariant for this same layering, and `parsed` relies on it
today. A key a threshold leaves out is absent from its settings (D1), so the top level's stands. So the
layering that the spec's "Inside a threshold the two keys layer as format does" requires holds with no
new code, and `thresholds.ts` gains no rule. That requirement is the rule's one home: it says which
state is in force and which of its formats the flag picks.

`activeAt` is taken off a threshold entry before its settings are read (`thresholds.ts:98`), so it is
never a settings key. `active` is a settings key, the format for a true flag, and has nothing to do
with it (`michael-council-rulings.md` ruling 10).

*Alternatives.* Letting a threshold's key take part of the top level's, such as some of its text or its
bar, would give a threshold half a state format, which the format language has no concept of and ADR
0022 does not describe. A rule in the binding or in the settings path over a `thresholds` list would
take a `thresholds` rule out of `thresholds.ts`, against AGENTS.md.

### D7. Every instrument-wide reader fixed at the read or at the bind spans the three formats of every state, and each format's own readers are bound with it

The state list is the one input all of these read, so widening it is the whole of the work:

| Reader | File | What it answers, and why it must span |
|---|---|---|
| `inspectFormats` | `format.ts` | `names`, `bar`, `composed` for the instrument; a second bar and a second composed variable across the states, because an instrument has one bar and one composed variable whatever text it renders |
| `names` (through the inspector) | `format.ts` | the notice gate: a state format naming `$notice` must open the feed; and the second-composed rule |
| `drawsBar` | `configuration.ts` | whether `thresholds` and `fill` are acceptable: a `$bar` in `active` is a format drawing a bar, so they are |
| `pending`, `namespaces`, `providerNameFault` | `configuration.ts` | which extensions the instrument waits for and which wrap it against faults: an extension named only in a state format must still wrap it, so a fault from that extension cannot escape the row |
| `readsBar` | `instrument-binding.ts` | whether the bar's number is read: true whenever any format the flag can pick draws the bar, so a bar any state draws is given its number instead of drawing an empty track |

Each of these readers walks `stateFormats(...)` (D4), so none restates which formats a state has or the
order they come in.

`topLevelFills` neither spans nor changes. It stays the `fills` of the top level's `format`, and its
one reader is `containProvided.fills`, which returns it only when choosing the state throws
(`instrument-binding.ts:313-320`, `:447`). No text is picked then and the render returns nothing, so
nothing the flag picks can depend on it, and an existing document whose bar only a threshold draws
keeps today's fallback.

`bindState`'s readers (the label and its gap, `composes` and `plain`, and `fills`) do not span. Each
answers for one format, and D2 binds each of a state's three formats through it.

`readsBar` is the row C1 and ruling 6 are about: computed from the top-level format and the thresholds'
written keys, it is false for an instrument whose only bar sits in `active`, so `atSample` reads no
number and the bar draws an empty track with no fault while the instrument still claims to fill. With
the state list widened and `readsBar` asked of all three formats, the number is read every sample
whichever text is picked, and the state still chooses from it — which is also what the spec's threshold
scenario requires when the flag is false.

### D8. The join order is fixed by moving one statement: `fields.declare` runs before `registry.accept`

`applyRegistration` declares the extension's fields and then accepts its registration; the accept runs
the watches, and the watch is the configuration's join. The swap makes the join see the fields the
registration just declared, which is the whole fix. Every refusal the registration can meet is decided
before either statement runs (`registration-listener.ts:377-389`, `:537-541`), so a refused
registration declares no field and accepts no variable; the fix changes no refusal, no order of
refusals, and no other observable behaviour, which is why no `instrument-registration` delta is needed
(ruling 8). Michael measured the swap on a clone: 915/915 tests and a clean typecheck.

**The proof drives the real path.** The two tests run through the harness the
`tests/registration.test.ts` row names, which composes the real registration listener, registry and
field store, with no stubbed `declaredType` — read the document before the first registration in one
and after it in the other, and each asserts that the row renders the text `active` writes from the
first report, not the variable's own `deciding` (ruling 13). The test where taiknr's first
registration arrives after the read is the one shown failing on today's order. Built with the rest of
this change and run with `registry.accept` still before `fields.declare`, it fails because the join's
flag check finds no boolean field (`michael-orientation.md` trap 1). D5 step 4 then refuses the
instrument alone with `settings-active`, so its rows render `blank` and one warning names it and
`active`. The test where the first registration arrives before the read is the control, and it passes
in either order.
`session_start` hands the listener its theme (`startup.ts:141`) before the document is read (`:149`),
and that accepts the held registration and declares its fields. They also cover the five
`number-modifiers` scenarios and the living provided-instrument scenarios that run before or after
the read.

*Alternatives.* Carrying the declared types into `accept` adds a second path for an answer the field
store already holds. Making the join wait a tick would leave a sample rendering `format` for no reason a
user can see. Re-running the join on later registrations would change ADR 0019's one-shot join for every
key (ruling 4).

### D9. The offered keys and the contract's option list are one set, tied where `pnpm typecheck` runs

`OFFERED_OPTIONS` gains `active` and `inactive`, and so does the contract's `options` union. The tie
lives in `tests/registration.test.ts`, above `usageProvider`, the function whose parameter type is the
copy it retires (`:2326-2327`). It adds no import declaration. The file already imports
`ProvidedDeclaration` (`:29-31`), and a second import of that name fails `pnpm typecheck` with TS2300.
Instead, the file's import from `instrument.ts` (`:28`) takes the two names as inline type specifiers,
as `:33` already mixes a value and types from one module:

```ts
import { DEFAULT_CELL_TEXT, type FOUNDATIONAL_OPTIONS, type OFFERED_OPTIONS } from "../extensions/jefferson/components/instruments/instrument.ts";
```

and the tie reads:

```ts
/** The keys a provider may opt in to, as Jefferson offers them and as the contract types them: one set. */
type Offered = Exclude<(typeof OFFERED_OPTIONS)[number], (typeof FOUNDATIONAL_OPTIONS)[number]>;
type Declared = NonNullable<ProvidedDeclaration["options"]>[number];
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
const tied: Same<Offered, Declared> = true;
void tied;
```

The hard-coded `"formats" | "thresholds" | "fill"` at `tests/registration.test.ts:2327` becomes
`NonNullable<ProvidedDeclaration["options"]>[number]`, which retires the third copy. `tsconfig.json`
includes `tests/**/*.ts`, and CI runs `pnpm typecheck`, so the tie runs on every pull request.
Michael measured this exact text in `tests/registration.test.ts` at 78ce638, with `:2327` retired as
stated:

- `pnpm typecheck` is clean;
- the file's 191 tests pass under `node --test`;
- widening either list alone fails `pnpm typecheck` with TS2322 at the `tied` line;
- widening both is clean.

No other test names the list's members. `tests/instrument.test.ts:109` compares each declaration's
options with `OFFERED_OPTIONS` itself, and `tests/jefferson.test.ts:310` pins `instrument.ts`'s export
names, so both hold the widened constant with no edit (measured at 78ce638 with the change built:
982/982).

*Alternatives.* A runtime test comparing two arrays proves the same fact only if someone remembers to
run it on the pair, and it cannot fail at the moment one list changes. A single exported list the
contract imports is impossible: the contract is the published types file and the CI step pins its
export, so it may not import this package's runtime.

### D10. One ADR outlives the change, and it is the docs pass's

The change records one decision that outlives it, and it is a docs-pass file, not a task (ruling 16,
`proposal.md` Impact):

- **Why a reported Boolean picks a format, and why no report is not false.** The flag's latest report
  chooses the text, `format` renders until there is one, and a state's text is a whole format rather
  than a word inside another. It supersedes nothing: ADR 0020 as amended by ADR 0022 already says
  blanking is judged against the format of the state in force, and this change reads that rule rather
  than changing it. Its number is the next free one when the docs pass writes it. `number-modifiers`,
  which this branch stacks on, already holds 0028 and 0029
  (`docs/adr/0028-a-format-formats-a-number.md`, `docs/adr/0029-jefferson-ships-a-spacer.md`), so at
  78ce638 that is 0030.

No second ADR is needed. The join-order swap changes no structure, no pattern and no dependency, and
ADR 0019's rule stands unchanged; the refusal channels are living requirement M11 restated for two new
keys, not a new decision. `AGENTS.md`, `ARCHITECTURE.md` and the four user pages are the docs pass's,
listed in the Migration Plan.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| `active` places `$bar(taiknr.pct)` and nothing else does: the bar draws an empty track with no fault while the instrument claims to fill | `readsBar` spans every state's three formats (D7), so the number is read every sample and the state converts it; `tests/format.test.ts` and `tests/instrument.test.ts` cover the width-0 comparison |
| An extension named only in `active` throws, and its fault escapes the row | `namespaces` spans every state's format, so `containProvided` wraps the instrument for that extension (D7); the spec's "An unavailable variable the chosen format names" pins the blanking |
| Michael's measured trap: the document is read before taiknr registers, so `active` is refused at the first registration | `fields.declare` before `registry.accept` (D8). The after-read load-order test is shown failing before the swap (D8), and ruling 8's grep shows no other join-time check reads a declared type |
| A boolean field only a later registration declares, where the first registration carries the variable and no field | The check judges the declarations in hand and runs once, so that instrument is refused alone at the join, with its warning, until the next session reads the document (ruling 4; ADR 0019) |
| An accepted instrument names `$ext.connected $ext.working`, `working` is its flag, and a later registration declares `connected` boolean, so the instrument now names two flags | It keeps its flag and no warning results (D4), which the spec's "A second flag a later registration declares" pins, so a binding that worked the flag out live would fail the test |
| A second flag found in a threshold's `format` while both keys name the first | One kind, `second-flag`, wherever the second flag sits, and D4's order decides which name is second (D5), so one warning results |
| A state's text depending on the width, breaking the row's sizing from its text at width 0 | `resolveFormat` takes a width it already had; the pick never reads it (D2), and `tests/format.test.ts` renders a state's format at width 0 and at 200 |
| A state whose `active` names a composed variable, `$taiknr.state`, and whose `format` does not | A binding that keeps the state's composed choice from `format` hands `active` no composed text, so the instrument renders nothing and `$timed(notice, 8)` hides at once. Each format is bound through `bindState` (D2), and the two tests Module & File Placement lists for `tests/configuration.test.ts` and `tests/registration.test.ts` fail on a binding that swaps segments alone |
| An existing document that names two boolean variables and writes neither key is refused | The one-flag limit applies only where a key is written (ruling 2), and the spec's "Two flags and neither key written" pins the acceptance |
| One of the two key lists widens alone and every test stays green | The compile-time tie (D9) fails `pnpm typecheck` on either one-sided edit |
| A provided instrument whose declaration does not opt in, where the document gives it `active` | The offered-key check refuses that instrument alone, as today (D5 step 3). A value that is not a string or does not parse is refused first by its own kind, as an unoffered `fill` the theme cannot use is today. Either way one warning names it and `active` |
| A user writes `active` on a document that names a provider's number field | Only that instrument is refused, with one warning naming it and `active`, because a number field is no flag (spec "A number field is no flag"; ruling 1's channel) |
| A sample renders a different state at two placements of the same instrument | The pick joins the sample's cache (D2), so `fills` and the text agree within a sample |
| `thresholds` and `fill` accepted on the strength of a `$bar` only a state draws, but the state in force draws no bar | The one bar variable found across all formats is read every sample (D7), and the threshold is chosen from its number whichever text the flag picks (spec "Thresholds a state's bar makes acceptable") |
| Pre-1.0 skew in either direction | The Migration Plan's rollback section states both directions and the exact refusal each produces |

## Migration Plan

**Deployment.** One branch, one merge. This branch stacks on `number-modifiers`, which must merge
first; nothing in this change depends on that change's *archived* state, because its deltas ADD only
(`michael-orientation.md` trap 3), so the archive order is free. There is no data or configuration
migration, nothing is written outside the process, nothing is cached, and no provider has to change
(R2), so the merge order against any provider is free. A document that writes neither key renders byte
for byte as it does today.

**Observability.** Nothing new is logged and nothing new is measured, because the extension has no
logger and the pick runs no provider code. An operator sees the change through the reports that already
exist: a refusal's warning names the instrument and the key or the second flag, and it either rejects
the document or refuses that instrument alone, as Context's bullet on the two refusal channels says;
rows render `blank` where an instrument was refused alone or is still held; and `/jefferson`, whose
`Shows` column keeps the variable's own text and so shows the provider's words beside a row showing the
user's.

**Rollback.** Revert the merge commit; there is no state to undo. Three consequences then hold, and
each is the behaviour of a Jefferson without this change:

1. A document that writes `active` or `inactive` on one of Jefferson's own instruments, or on one of its
   own definitions, is rejected whole, for an option that declaration does not have. The default row
   renders, and the warning names the instrument and the key.
2. A provider that declares `options: ["active"]` has its *whole registration* refused — every
   variable and every instrument it carries — with Jefferson saying it declares an option Jefferson
   does not implement (living instrument-registration "An option Jefferson does not implement";
   `registration-listener.ts:377-389`, `:537-541`). Not one instrument: the registration.
3. A document that writes neither key loads and renders exactly as it does after this change, and
   `/jefferson` is unchanged either way.

Both breaks are pre-1.0 and Joel has accepted them as cheap (ruling 17). The docs pass states the
second in `docs/extension-authors.md`, where a provider author reads what opting in costs.

**Before the merge.** Two gates, both Joel's:

- **Joel's live check** is `tasks.md` 7.1. It is his to observe, never ticked by the writer, and comes
  before the archive. From a scratch agent directory, never by editing
  `~/.pi/agent/pi-jefferson.json`, his own `recallState` gains `active` and `inactive`, and he watches
  the row change words in `taiknr`'s two states (2026-11-06, 2026-11-08; ruling 17).
- **The merge waits for his go** (2026-11-08).

**Outside `tasks.md`.** The following come after the implementation gate and are no coder's task
(implementation-readiness §4; ruling 16):

- **The docs pass**, by ruling 16 and `proposal.md` Impact: `docs/instruments.md` (`:62`, `:70`, and the
  definition's options at `:122`) and `docs/extension-authors.md` (`:252`'s count and table, the page's
  boolean-field section, and the version-skew sentence above) gain the two keys, `docs/configuration.md`
  gains them in its settings and threshold sections (`:117`, `:156`, `:162`, and its warning table),
  `docs/formats.md` gains one syntax example, `ARCHITECTURE.md` (`:47`, `:49`) and `AGENTS.md`'s two
  sentences about `OFFERED_OPTIONS` are corrected, and the ADR below is written. The comment above
  `OFFERED_OPTIONS` (`instrument.ts:36`) needed no docs-pass edit: the coder corrected it with the
  code.
- **The ADR of D10.**

## Open Questions

- **A third format for "not yet known".** The prior art splits: Starship, i3status and Powerlevel10k
  name an unknown state, while tmux and Oh My Posh collapse it into false (`research-chidi.md` §3). R1
  gives two keys and no report is not false, so a third text has no place to go yet. A later change can
  add one without undoing anything here, because "no report renders `format`" is one rule in one place.
- **Staleness.** No tool in the prior art ages a value out (`research-chidi.md` §3), and R1's "most
  recent" says a provider that stops reporting keeps its last value in force. A change that ages one out
  owes the decision and the wording for it; nothing here shapes it.
- **What the spinner names.** The next consumer of a Boolean is the provider spinner (2026-11-15). It
  will sit inside whatever text a flag picks, exactly as `$timed` and `$bar` do, and nothing here
  forecloses it or builds it.
