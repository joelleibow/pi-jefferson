# Tasks

## File Boundary

Every path is repository-relative and already exists: nothing is created and nothing is deleted. Each
file keeps the one responsibility `design.md`'s file placement table gives it; the change widens what
that responsibility is fed.

| Path | Change | What changes, and why |
|---|---|---|
| `extensions/jefferson/components/instruments/instrument.ts` | Modify | `OFFERED_OPTIONS` gains `active` and `inactive` (D1, D9). The comment above it was corrected with the code. |
| `extensions/jefferson/instrument-contract.ts` | Modify | The `options` union gains the same two names and nothing else; the file stays types only (D9). |
| `extensions/jefferson/components/variables/variable.ts` | Modify | `isBoolean` loses the `Readings` parameter it never used, and one optional member answers the field's latest report (D3). |
| `extensions/jefferson/format.ts` | Modify | `StateFormats<F>` and `stateFormats` are added as the one home of "a state is three formats" and the order every instrument-wide reader walks; the `isBoolean?.()` call site drops its argument (D3, D4, D7). |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | Modify | The adapter sets both members outside the `number` branch; `ConfiguredInstrument` gains `active`, `inactive` and `flag`; `InstrumentSettings` omits `flag`; each state binds its three formats through `bindState`; the pick runs once per sample inside `atSample`; `fills` comes from the picked format; `readsBar` spans the states; `topLevelFills` stays the top level's `format`'s; the `BoundState` comment says at most three per state; the binding's own `inspectFormats` call takes `stateFormats(...)` of the parsed state list, so `names`, `bar`, `composed` and `namespaces` span every state's three formats (D1, D2, D3, D4, D7). |
| `extensions/jefferson/configuration.ts` | Modify | The two keys are read and refused in the top level and in every threshold; the three fault kinds and their sentences; the instrument's flag is settled once and handed over as `ConfiguredInstrument.flag`; `drawsBar`, `pending`, `namespaces` and `providerNameFault` are computed over `stateFormats` (D1, D4, D5, D7). |
| `extensions/jefferson/registration-listener.ts` | Modify | `fields.declare` runs before `registry.accept` (D8). Nothing else in the file changes. |
| `tests/registration.test.ts` | Modify | The offered-key tie replaces the hard-coded union at `:2327`; the adapter's two members, driven directly as `:2266` and `:2282` drive the real adapter; the opt-in cases; the two load orders; the later-declared boolean field (D3, D4, D5, D8, D9). |
| `tests/configuration.test.ts` | Modify | The settings surface's acceptances, refusals and renders (D1, D2, D5, D6, D7). |
| `tests/format.test.ts` | Modify | The inspector over three formats per state, a second bar and a second composed variable across the states, and a state's format at width 0 and at width 200 (D1, D7). |
| `tests/instrument.test.ts` | Modify | The binding-level tests: the pick, `fills`, blanking judged against the picked format, one instrument twice in a row (D2). |
| `tests/jefferson.test.ts` | Modify | The export pin's `format.ts` row gains `stateFormats` — one line (D4; `redgreen-derek.md`, Gaps 1) — and one test, P1 with P2's header, driving `/jefferson` through the harness while a row writes `active` (spec "A flag's Shows line stays the variable's own text"; `redgreen-derek.md` P1). |

Explicitly unmodified, by `design.md`'s "Explicitly untouched" list and `redgreen-derek.md`'s measured
diff: `extensions/jefferson/thresholds.ts`, `registration.ts`, `data/provider-fields.ts`,
`data/field-value.ts`, `startup.ts`, `shipped.ts`, `variables-report.ts`, every datum group under
`components/variables/`, `components/visuals/`, `package.json`, `tsconfig.json`, `.github/workflows/`,
and the `pi-jefferson/instruments` export.

No Markdown file is in this boundary. The docs pass owns `ARCHITECTURE.md`, `AGENTS.md`,
`docs/instruments.md`, `docs/configuration.md`, `docs/extension-authors.md`, `docs/formats.md` and the
ADR (ruling 16; `design.md` D10). Nothing here happens after the merge.

**Boundaries, their errors and their records.** No task adds a logger or a log line: the extension's
only `console.error` is the registration drain, so a refusal's record is its warning and its fault kind
(`michael-council-rulings.md` ruling 14). D5 fixes the settings surface's error behaviour: a value that
is not a string, a value that does not parse and an unoffered key refuse on `own`; a key naming no flag
and a second flag refuse on `channel`; one warning names the instrument and the key, or the second
flag, and one refusal per instrument is reported. Group 5's one production change is the order of two
statements at the registration boundary, so no refusal, fault kind or warning moves (D8). Every task
below that names a test names the `redgreen-derek.md` label where that test went red at `78ce638` and
green with the change; a test that already held at `78ce638` is marked **pin**, and a pin is proved by
staying green.

**Where each test comes from.** Every labelled test is ported from
`.pi/marbleization/state-based-instruments/redgreen-checks.ts` into the file its task names, except the
tests their tasks mark as new: 3.1's inspector-level `J6` and `J7`, and 5.1's `H1` pair and `J7`'s
after-read run (readiness-READY-R4-02, codebase-CB-R4-01). Those carry the titles their tasks give
them.

- Titles: keep the spike's title, which begins with the label, but drop the word `pin:` from `G1`, `G2`
  and `G4`, which are proofs here (readiness-READY-R1-06). The repository already repeats label
  prefixes across changes (`tests/registration.test.ts` holds 18 tests titled `A1 …`), so the full
  title identifies the test.
- Helpers: where the destination file already has an equivalent of a spike helper, use it.
  - `tests/registration.test.ts` has `line`, `placeholder`, `settle` and `registeredRow`.
  - The spike's `read(document, {ext: {variables, instruments}})` becomes `readWithProvider(document,
    {ext: variables}, instruments)` (`tests/configuration.test.ts:1724-1744`). Pass each spike
    provider's `.variables`, and pass its `instruments` as the third argument, which
    `readWithProvider` hands to `taiknr` alone.
  - Every other spike helper a ported test uses becomes a private function in each destination file
    that lacks it: `cellOf`, `rendered`, `shown`, `raw`, `row`, `parts`, `lines`, `placeholder`,
    `recall`, `recallDocument`, `recallRegistration`, `recallReport`, `layered` and `start`, with the
    `Provider` type.
  - The spike's `SpikeVariable` type is not ported: after 2.2, `InternalVariable` carries
    `booleanValue`.
  - `tests/configuration.test.ts` drives `I3` (3.5) and `J7`'s refusal (3.7) through `start`. So it
    imports `harness`, `useTempAgentDir`, `writeAgentDocument` and the `FakeSession` and `Harness`
    types from `./session-harness.ts`, and adds `EventBus` to its type import of `Theme` and
    `ThemeStyle` from `@earendil-works/pi-coding-agent`. Measured: `I3` ported this way passes, and
    `pnpm typecheck` is clean.
  - No new test file and no new shared helper file, as `design.md`'s "Why no new file" requires.
- Assertions: a task's assertions govern where they are stronger than the spike's
  (readiness-READY-R1-06, codebase-CB-02).
- The kept diff: `.pi/marbleization/state-based-instruments/redgreen-change.diff` is a reference for how
  the design was measured, not a patch to apply. Each task's production change is derived from the task
  and `design.md`. Where the diff and `design.md` differ, `design.md` governs; the known case is D5's
  does-not-parse sentence (`redgreen-resolve.md`, redgreen-5).

## 1. The two keys are offered, and the two lists are tied (D9)

- [x] 1.1 In `tests/registration.test.ts`, retire the hard-coded `"formats" | "thresholds" | "fill"` at
  `:2327` in favour of `NonNullable<ProvidedDeclaration["options"]>[number]`, and add D9's tie verbatim
  above `usageProvider`: `Offered`, `Declared`, `Same`, and `const tied: Same<Offered, Declared> = true;
  void tied;`. Add no import declaration: `FOUNDATIONAL_OPTIONS` and `OFFERED_OPTIONS` join the file's
  existing import from `instrument.ts` as inline type specifiers, as `:33` already mixes a value and
  types from one file. Test: the tie is the check, and it fails the moment one list moves —
  `redgreen R-N`, measured: widen `OFFERED_OPTIONS` alone → `tests/registration.test.ts(2335,7): error
  TS2322: Type 'true' is not assignable to type 'false'`, the same for the contract alone, and widen
  both → `tsc --noEmit`, no output. Boundary: each list widened alone, in either direction; both lists
  unchanged. Verify: `pnpm typecheck` clean with the tie in place and neither list widened, and the
  file's 191 tests pass under `pnpm test`.
- [x] 1.2 Add `active` and `inactive` to `OFFERED_OPTIONS` in
  `extensions/jefferson/components/instruments/instrument.ts` and to the `options` union in
  `extensions/jefferson/instrument-contract.ts`, in one edit, so 1.1's tie never sees one list without
  the other. Test: 1.1's tie (`redgreen R-N`). Boundary: a provider declaration offering one new key
  and not the other is refused by the existing option check, which this task does not touch. Verify:
  `pnpm typecheck` clean; then widen either list alone, confirm TS2322 at the `tied` line, restore both,
  and confirm clean again — `redgreen-derek.md`'s three D9 measurements.
- [x] 1.3 Confirm the two pins `redgreen-derek.md` measured hold with no edit: `tests/instrument.test.ts`
  `:109`'s `assert.deepEqual(declaration.options, OFFERED_OPTIONS)` and `tests/jefferson.test.ts`
  `:310`'s export-name list for `instrument.ts`, both **pin** (Gaps 2: "measured green with no edit").
  Verify: neither file is changed in this task; `pnpm test` green.
- [x] 1.4 Group check: `pnpm typecheck` clean and `pnpm test` green.

## 2. The variable model, and the adapter's two members (D3)

- [x] 2.1 In `tests/registration.test.ts`, drive the real adapter directly, as `:2266` and `:2282` do
  ("A1 a provider variable reads its view"), passing a view as `adaptProvidedVariables`' third parameter
  (`view`, `instrument-binding.ts:162`) and a field-type closure as its fifth (`declaredType`, `:164`),
  in the positions `:2266` and `:2282` use; no document is read and no model call is made. Assert
  `isBoolean()` is `true` on a boolean field's variable that carries no `number` (`redgreen F2`, first
  assertion: red at `78ce638`, `undefined`) and `booleanValue()` is `undefined` before the provider's
  first report, the latest report
  after it, and `undefined` for a variable named for a number field (`redgreen F7`: red at `78ce638`,
  "member absent"). Boundary: uninitialized (no report yet), a number field, a boolean field with no
  number, a composed variable (which carries neither member). Verify: `node --test
  tests/registration.test.ts` fails at these assertions before 2.2–2.4 and passes after; F2's render
  assertion is 4.5's.
- [x] 2.2 `extensions/jefferson/components/variables/variable.ts`:
  `isBoolean?: (readings: Readings) => boolean` becomes `isBoolean?: () => boolean`, losing the
  `Readings` parameter the adapter ignored. It stays optional, because only the adapter sets it
  (`instrument-binding.ts:276`) and Jefferson's own variables carry none. `booleanValue` is added as
  `booleanValue?: () => boolean | undefined`, documented as the latest value the provider reported for
  the field. No other member moves.
- [x] 2.3 `extensions/jefferson/components/instruments/instrument-binding.ts`: `adaptProvidedVariables`
  sets `isBoolean` and `booleanValue` on every non-composed adapted variable, outside the `number`
  branch, so a flag a provider gives no number is recognised; composed variables keep leaving at the
  walk's existing `continue`, and no Jefferson variable is adapted. Both read the one field store
  through the closure the listener already hands the file. `isBoolean` returns
  `declaredType(name) === "boolean"`. `booleanValue` returns `view()[name]` when that value is a
  boolean, and `undefined` otherwise. A boolean in the view can only be a boolean field's report
  (`provider-fields.ts:76-84`), so a number field answers `undefined` (F7). No test-only branch and no
  new member.
- [x] 2.4 `extensions/jefferson/format.ts`: the `isBoolean?.()` call site drops its argument. Nothing
  else in the render changes in this group.
- [x] 2.5 Group check: `pnpm typecheck` clean and `pnpm test` green, including the five
  `number-modifiers` scenarios `design.md`'s Context lists as still passing.

## 3. The settings surface reads the two keys, refuses them, and settles the one flag (D1, D4, D5, D7's read-side readers)

- [x] 3.1 `tests/format.test.ts`: hand `stateFormats(...)` of a state list to `inspectFormats`.
  Add `stateFormats` to the file's import from `format.ts` (`:7-10`). Write two inspector-level tests.
  Both are new, not spike ports, and they differ from 3.7's document-level `J6` and `J7`.
  - `J6 the inspector counts a second bar across a state's formats` (red → green): over the file's
    lookup `set` (`:39`), assert that `inspectFormats(stateFormats([{ format: parseFormat(set,
    "$contextPercent $bar(contextPercent)", fgCheck), active: parseFormat(set, "$bar(contextTokens)",
    fgCheck) }]), set)` deep-equals `{ refused: "second-bar", second: "$bar(contextTokens)" }`. Assert
    it as the existing second-bar test does (`:1051-1056`). The inspector returns that object and no
    sentence; `draws two bars:` is the settings path's, which 3.7 asserts.
  - `J7 the inspector counts a second composed variable across a state's formats` (red → green): over
    `providerLookup({ state: { composed: { select: () => "busy", values: {}, formats: { busy:
    "Working" } } } })` (`:1110-1112`), with `format` parsed from `$notice` and `active` from
    `$taiknr.state`, assert that `inspectFormats(stateFormats([{ format, active }]), lookup)`
    deep-equals `{ refused: "second-composed", second: "$taiknr.state" }`. That instrument's own
    refusal is 3.7's to assert.
  Boundary: a second bar and a second composed variable, each across states rather than inside one
  format. Verify: before 3.2 the file fails to link, because `stateFormats` is not exported (measured:
  `SyntaxError …does not provide an export named 'stateFormats'`, and the whole file reports one
  failure). After 3.2 both tests pass. Then show each failing at its own assertion by removing `active`
  from `stateFormats`' walk, and restore it.
- [x] 3.2 `extensions/jefferson/format.ts`: add the exported type `StateFormats<F = Parsed>` and the
  function `stateFormats<F>(states)`, beside `inspectFormats` whose input order it fixes, in D4's order:
  the top level first, then each honoured threshold from the lowest `activeAt`, and within each state
  `format`, then `active`, then `inactive`. `inspectFormats`' own signature does not change. The
  settings read (3.8) and the binding (4.7) hand it `stateFormats(...)`. Two callers keep handing it a
  plain list of parses, because a default format is one format and no state:
  - the registration listener's check of a provider's one default format
    (`registration-listener.ts:432`, `inspectFormats([parsed], lookup)`);
  - the existing inspector tests (`tests/format.test.ts:1048-1059`).

  That order gets no second home.
- [x] 3.3 `tests/jefferson.test.ts`: `format.ts`'s pinned export list gains `stateFormats`. The pin is
  what fails first: `redgreen-derek.md` Gaps 1, measured — `every shipped file's exported keys are
  pinned…` → `AssertionError: ../extensions/jefferson/format.ts` before the line is added. Verify:
  `pnpm test` red before the line, green after; one line.
- [x] 3.4 `extensions/jefferson/components/instruments/instrument-binding.ts`: `ConfiguredInstrument`
  gains `active?: Parsed`, `inactive?: Parsed` and `flag?: string`; `InstrumentSettings` becomes
  `Omit<ConfiguredInstrument, "thresholds" | "flag">`, because the flag belongs to the instrument and
  not to a state; `SettingsOutcome`'s settings arm is typed `ConfiguredInstrument`, which is what it now
  carries. Test: none of its own — a type-only change, verified by `pnpm typecheck` and by 3.10 writing
  `flag` and group 4 reading it.
- [x] 3.5 `tests/configuration.test.ts`: the values, one test each. `redgreen I2` (red → green):
  `"inactive": "idle · $recallIds"` is refused, and `configuration.warning` contains `("model"'s
  inactive format names a variable Jefferson does not provide: "$recallIds")`. `redgreen I3` (red →
  green): a provided instrument that opted in with `"inactive": {"fg": "warning"}` is refused alone,
  and `assert.deepEqual(session.notified, [{ message: 'pi-jefferson: \"taiknr.usage\" is configured
  with an inactive format that is not a string; it renders blank', type: "warning" }])`, through the
  private `start` the Helpers bullet names. `redgreen I1` (red → green): a settings object where a
  format belongs on `path` is rejected, `configuration.warning` containing `(instrument "path" has an
  active format that is not a string)` and the default row rendering — it is step 1's sentence, so it is red at
  `78ce638` and again after task 1.2 alone. `redgreen Q6` (red → green): `active: 5` inside a threshold
  at 150, which the reader drops, still rejects the document, because every written threshold's values
  are checked (living "Every value inside a threshold is checked as a top-level value is"). Boundary: a
  settings object, a non-string on a provided instrument, a number where a format belongs, a threshold
  the reader drops.
- [x] 3.6 `extensions/jefferson/configuration.ts`: `values()` parses `active` and `inactive` with
  `parseFormat` and the same foreground check it builds for `format`, for the top level and for every
  threshold written, honoured or not, before the key policy. Add the kinds `settings-active` and
  `settings-inactive` with D5's three sentences each — not a string: `notAFormatSentence(place, key)`
  for one of Jefferson's own instruments or a definition, and `carries(`an ${key} format that is not a
  string`)` for a provided instrument (`configuration.ts:313-316`); does not parse:
  `sayForwarded(`${key} ${error.message}`, place)`, exactly as D5's table gives it, the parser's message
  already beginning `format `; names no flag: D5's `sayPossessive` sentence. Each sentence names the
  instrument or the threshold's place itself, because the warning prints only the sentence. The helper
  (`configuration.ts:155`) becomes ``(place: string, key: "format" | "active" | "inactive" = "format") => `${place} has ${key === "format" ? "a" : `an ${key}`} format that is not a string` ``.
  Its two existing callers (`definitionOf`, `:169`, and the `settings-format` branch, `:316`) are
  unchanged and still read `has a format`. The three assertions that pin that sentence
  (`tests/configuration.test.ts:1087`, `:1187`, `:1970`) stay green, and `active` and `inactive` read
  `has an active format` and `has an inactive format`. No log line.
  `values()` returns the two parses as `ParsedSettings.active` and `ParsedSettings.inactive`
  (`configuration.ts:180`). They reach `ConfiguredInstrument` through the spreads that already carry
  `parsed`'s neighbours: `...rest` for a threshold (`:517`) and `...topSettings` for the top level
  (`:527`). The top level's two keys are not copied into a threshold's settings (D1).
- [x] 3.7 `tests/configuration.test.ts`: the tests the widened state list turns green, all red → green
  at 3.8. `redgreen Q4` (red → green): a provider variable misnamed in `active` (`$taiknr.recallIdz`)
  takes today's `unknown-provider-name` sentence, so `providerNameFault` spans a state's `active`.
  `redgreen J6` (red → green), the document-level read: `context` with the format
  `$contextPercent $bar(contextPercent)` and `active: "$bar(contextTokens)"`; assert that
  `configuration.warning` contains `(instrument "context" draws two bars: $bar(contextTokens))` and that
  the row renders the placeholder, as the default row draws it through `configurationSource`.
  `redgreen J7` (red → green), its refusal: a document whose format names `$notice` and whose `active`
  names the composed `$taiknr.state` has that instrument refused alone, one warning naming it and
  `$taiknr.state`, the rest rendering — 3.1 proves the inspector's fault, this asserts the outcome.
  Two more tests sit here, each red → green at 3.8, and red at `78ce638` and again with only 1.2
  applied (measured). `redgreen J3`, its acceptance at the read: call `readWithProvider({instruments:
  {recallState: {label: "Recall:", format: "$taiknr.recallRunning", active: "$bar(taiknr.pct)
  deciding", thresholds: [{activeAt: 50, inactive: "idle, busy"}]}}, rows: [[{instrument:
  "recallState"}]]}, {taiknr: {recallRunning: {text: () => "idle", isBoolean: () => true,
  booleanValue: () => false}, pct: {text: () => "60%", number: () => 60}}})`, and assert that
  `configuration.warning` is `undefined` and `reported` is `[]`. The render half stays in 4.4.
  `redgreen O5`, its hold at the read: call `readWithProvider({instruments: {recall: {format:
  "$model", active: "$taiknr.recallRunning"}}, rows: [[{instrument: "recall"}]]}, {})`, and assert
  that `configuration.warning` is `undefined`, `configuration.pendingNamespaces` deep-equals
  `[{written: "recall", extension: "taiknr"}]`, and `reported` is `[]`. The harness half stays in 5.1.
  Boundary: a misnamed name in a state's key rather than in the format, a second bar and a second
  composed variable across states rather than inside one format, a bar and an extension's namespace
  named only in a state's key.
- [x] 3.8 `extensions/jefferson/configuration.ts`: build the state list as `StateFormats[]` and compute
  `drawsBar`, `pending`, `namespaces`, `providerNameFault` and the inspector's input over
  `stateFormats(...)` of it, so an extension named only in a state's key still wraps the instrument
  against its faults and a `$bar` a state draws still makes `thresholds` and `fill` acceptable.
  Each reader's proof is in 3.7:
  - the inspector's input: `J6`'s document-level read;
  - `namespaces`: `J7`'s refusal, which refuses the instrument alone because `channel` is the
    instrument once a state's key names `taiknr`;
  - `providerNameFault`: `Q4`;
  - `drawsBar`: `J3` at the read;
  - `pending`: `O5` at the read.

  Shown catching a mistake: narrow any one of these readers to the states' `format` alone and its test
  fails; restore it and the test passes. This was measured for `drawsBar`, `pending`, `namespaces` and
  `providerNameFault`.
- [x] 3.9 `tests/configuration.test.ts`: the refusals the flag check makes, one test each. Red → green,
  step 4's proofs: `G1` (`path` with `active`), `G2` (`llm` with `$model` and `active`), `G4`
  (`inactive` beside `$model`) and `F5` (a composed variable names no flag) each assert that
  `configuration.warning` contains its sentence — `(instrument "path"'s active needs a flag, and no
  variable its formats name is one)`, `(instrument "llm"'s active needs a flag, and no variable its
  formats name is one)`, `(instrument "model"'s inactive needs a flag, and no variable its formats name
  is one)`, and `(instrument "noticeState"'s active needs a flag, and no variable its formats name is
  one)` — and that the default row renders. Once 1.2 has widened the
  list, each of those documents is accepted until the flag check lands, so none of them is a pin. Red →
  green: `G3` (a provided instrument that opted in and names no flag is refused alone,
  `settings-inactive`, one warning, the rest of the document renders), `H1` (a format naming one flag
  and `active` another → `second-flag` naming `$taiknr.archiving`), `H2`
  (`active: $bar(taiknr.otherFlag)` → `second-flag` naming `$taiknr.otherFlag`), `H3` (a threshold's own
  `inactive` naming another flag → `second-flag`), `H4` (`format` and `active` naming the same flag is
  accepted and renders). **Pins**, green at `78ce638` and green after (`redgreen-derek.md` Gap 3): `G6`
  (`active` in a threshold at 150 is accepted, no warning, `hot` never renders), `H5` (two flags and
  neither key written is accepted), `A2` (a document writing neither key renders as it does today), `A3`
  (a definition writing the two keys and no `format` is rejected, naming the missing `format`).
  Boundary: neither key written, one key written, the same flag named twice, two different flags, a
  threshold the reader drops.
- [x] 3.10 `extensions/jefferson/configuration.ts`: run the flag check in `settingsFor`. Steps 4 and 5
  run in `settingsFor` after the provider-name check and the `formats` checks, just before the settings
  are returned: step 4, the instrument names a flag, on `channel`, naming `active` where any honoured
  state writes it and `inactive` otherwise; step 5, at most one flag, on `channel`, with `second-flag`'s
  sentence `<subject> names two flags: $<second>`. Step 3, the offered key, stays where it is today, in
  the key policy (`configuration.ts:443-458`), before the pending return, with no new kind. Steps 1 and
  2 stay in `values()` (3.6). Steps 4 and 5 read the top level and the honoured thresholds only. Write
  the settled name as `ConfiguredInstrument.flag`, a `string` set only where step 4 runs, so the bind
  reads that name and never re-derives it.
- [x] 3.11 Group check: `pnpm typecheck` clean and `pnpm test` green.

## 4. The binding: three formats per state, and one pick per sample (D2, D6, D7's bind-side readers)

- [x] 4.1 `tests/instrument.test.ts`: the binding-level tests, building a bound instrument from a
  configured map as `:98` and `:464-534` do. Red → green: `K1` (`fills()` is true while the flag is
  true and false while it is false), `K3` (one row, two placements → both render `active`'s text), `C2`
  (an unreported variable the picked format does not name cannot blank the row), `C3` (an unknown
  variable the picked format does name blanks the instrument, label included). Boundary: no report, an
  unknown name the picked format names, an unknown name only the unpicked format names.
- [x] 4.2 `tests/format.test.ts`: `redgreen K2` (red → green) — a state's format renders the same text
  at width 0 and at width 200.
  - Fixture: build over `instrumentBindings`, which this file already imports (`:18`), from a
    configured map, as `rendered` (`:60-72`) builds one. Bind `model` with `parsed`
    `$taiknr.recallRunning`, `active` `on call`, `inactive` `round over`, `flag:
    "taiknr.recallRunning"` and `label: "Recall:"`, over `providerLookup({recallRunning: {text: () =>
    "deciding", isBoolean: () => true, booleanValue: () => true}})`, this file's own wrapper for
    `lookupWith({}, {taiknr: …})` (`:1110-1112`), as its flag cases at `:1228` and `:1325` use it.
  - Assert: the render at width 0 and the render at width 200, each stripped of terminal sequences
    and trailing space, are equal, and both are `Recall: on call`.
  - Why `active` holds the user's own words and not the variable's `deciding`: so the test fails while
    the binding still renders `format`. Measured: red at `78ce638`, red with the pick of `active`
    removed, green with the change, and `pnpm typecheck` clean.
  - Boundary: width 0, width 200, the same report both times.
- [x] 4.3 `tests/configuration.test.ts`: the renders, one test each, all red at `78ce638` and green with
  the change: `A1` (`Recall: deciding`), `A4` (two rows, one setting, the same words), `B1` (true, then
  false), `B2` (the provider's `idle` does not pick; the document's `round over` renders), `B3` (three
  renders after one report all show `active`'s text), `B4` (a throwing text resolver, `active` naming no
  variable → `deciding`, no fault), `C1` (the whole text, the ids gone), `C4` (`Recall: idle`, with the
  one gap), `C5` (the instrument's background covers the label and the chosen text), `D1` (before the
  first report the state in force's format renders — `""` here, because it names only the flag), `D2`
  (a provider that never reports), `D3` (a numeric reading of 0 is no value), `E1` (only `active`),
  `E2` (only `inactive`), `E3` (no warning and no fault for the key left out), `F3`
  (`$bar(taiknr.recallRunning)` with `active: busy`), `I4` (`"inactive": ""` with the label `Recall:`
  and a false flag renders `Recall:` alone), `J1` (`deciding|warning` renders in `warning`; `idle` keeps
  the instrument's style), `J4` (a `$timed` piece in a state: `namesNotice` true, at `sampledAt` 4,000
  the notice's `warning` text then ` deciding`, at 8,000 `deciding`), `J5` (`"  idle  "` renders
  `idle`), `L1`–`L4` (the four layering cases: a threshold writing only a `format`; a threshold's
  `format` where the top level writes one key; a threshold's own two keys; a key a threshold leaves
  out), `Q5` (a fault from an extension `active` alone names is contained: the row renders `""` and one
  fault names `taiknr`). Boundary: no report, a numeric 0, an empty string, whitespace at a key's
  edges, a threshold writing only a `format`, a threshold writing its own keys, a key a threshold
  leaves out.
- [x] 4.4 `tests/configuration.test.ts`: the bar a state draws. `redgreen J2` (red → green): a bar
  `active` places draws where that format puts it, 60% of its columns filled at `pct` 60, and while the
  flag is false the instrument is `idle` and does not fill. `redgreen J3` (red → green): `thresholds`
  is accepted on the strength of a bar only `active` draws; with the flag false the row renders
  `idle, busy` at `pct` 60 and the top-level format's own text at 40. Boundary: `pct` 60 and 40, the
  flag true and false.
- [x] 4.5 `tests/registration.test.ts`: `redgreen F2`'s second assertion (red → green) — through the
  real adapter, a provider declaring the boolean field `working` and a variable of that name with no
  numeric reading, and a document writing both keys around it, renders the two states. Boundary: a
  boolean field with no number, both states.
- [x] 4.6 `tests/registration.test.ts`: two tests through the harness, `useTempAgentDir` and
  `writeAgentDocument`. `redgreen J8`, moved here to follow `design.md`'s placement row (red → green):
  `model` with `label: ""`, `format: "$taiknr.working"` and `active: "$taiknr.state"`, alone in its
  row; before `h.start`, emit a registration with `fields: {saved: "string", working: "boolean"}`, a
  `working` text variable, and the composed `state` of "A6 a provided composed format renders the
  selected text" (`:1466-1486`); then emit reports of `working: true` and `saved: "3"`. Assert that
  `line(session)` is `Working on 3` and that `session.notified` is `[]` after `settle()`. **pin**: "a
  bar only a threshold draws keeps the top level's fallback when choosing the state throws" — `model`
  with `label: ""`, `format: "$taiknr.saved"` and `thresholds: [{activeAt: 0, format: "$taiknr.saved
  $bar(taiknr.saved)"}]`, placed before `cost`, and taiknr's `saved` carrying a `number` that returns
  `{ get then() { throw } }`; assert that `line(session)` is `Cost: $0.000`. Shown catching a mistake:
  widening `topLevelFills` to any threshold's `fills` fails it (measured). Boundary: a composed variable
  a state names; a bar only a threshold draws with the state's choice throwing.
- [x] 4.7 `extensions/jefferson/components/instruments/instrument-binding.ts`: bind each state's three
  formats through `bindState`, each a `BoundState` of its own with its own segments, label and gap,
  composed choice and kind texts, and `fills`. The state's `format` binds as today (its own parse, else
  the top level's, else the declaration's default); `active` and `inactive` bind where the layered state
  carries them, and the read does not copy the top level's two keys into a threshold's settings. Change
  the `BoundState` comment to say at most three per state, so the cap of five counts states and an
  instrument holds at most fifteen. The binding's own `inspectFormats` call takes `stateFormats(...)` of
  the parsed state list, so `names`, `bar`, `composed` and `namespaces` span every state's three formats
  (D4, D7); `J8` and `Q5` fail if that input stays `format` alone (measured).
- [x] 4.8 `extensions/jefferson/components/instruments/instrument-binding.ts`: pick inside `atSample`.
  The bar's number chooses and layers the state first, unchanged; the pick runs on the state each of
  `atSample`'s two branches chooses:
  - the no-bar branch, which takes the top level's state with no number
    (`instrument-binding.ts:417-418`), so an instrument with no bar picks too, Joel's `recallState`
    among them;
  - the bar branch, after `stateAt` (`:419-433`).

  A thrown outcome (`:434-436`) carries no pick. The instrument's `flag` name is looked up in the same
  lookup the check used and `booleanValue()` is read once; that state's `active` (true) or `inactive`
  (false) is chosen where the state carries that key, and its `format` otherwise — before any report,
  or for a value the state has no key for. The picked `BoundState` joins the sample's cache, and `fills`
  and `render` read it. The flag is never re-derived, and no value is read per width or per placement.
  Shown catching a mistake: picking only in the bar branch leaves every barless instrument
  rendering `format` — 17 of the spike's 67 checks fail, B1, O1 and J8 among them, while `pnpm typecheck`
  stays clean (measured).
- [x] 4.9 `extensions/jefferson/components/instruments/instrument-binding.ts`: `readsBar` spans every
  state's three formats through `stateFormats(...)` of the bound states, so a bar any state draws is
  given its number every sample; `topLevelFills` stays the top level's `format`'s, and its one reader is
  the throwing-state fallback (`michael-01`). Verify: 4.4's `J2` goes green here, because its bar sits
  only in `active` and this widening is what gives it a number every sample. `J3` does not wait on the
  widening: the threshold that document writes sets `inactive`, a key other than `fill`, so
  `readsBar`'s second disjunct already holds and its render half went green with the pick at 4.8. The
  fallback regression test stays green.
- [x] 4.10 Group check: `pnpm typecheck` clean and `pnpm test` green.

## 5. The join sees the registration's own field declarations (D8, D5's join cases)

- [x] 5.1 `tests/registration.test.ts`: the tests that read a document, each through `harness()`,
  `useTempAgentDir` and `writeAgentDocument`, with a registration arriving after the read emitted from
  `afterSessionStart` — never `liveProvider()`, which reads no document (design's `CR3-01`); a second
  registration carries only `fields` and `instruments: []`. Each was red at `78ce638` — the spike's
  measurement for its own checks, and `codebase-CB-R4-01`'s for `H1`'s two runs and `J7`'s after-read
  run. Written after group 4, `O1` and `H1`'s after-read run (readiness-READY-R1-07)
  fail before 5.2, and the rest already pass: `O1` (the document read first, then taiknr's first
  registration: from the first report the row renders the user's words, not the variable's `deciding`),
  `O2` (the control: the same document read after taiknr registers — `session_start` drains the held
  registration first), `O3` (a variable in the first registration and its boolean field only in the
  second → refused alone at the join, naming it and `active`), `O4` (a later-declared second flag stays
  accepted, with `busy` while `working` is true and the format once it is false), `O5` (the namespace
  never registers → held, blank, one warning naming it and the namespace "has not registered"), `F4` (a
  number field is no flag: refused alone, one warning naming it and `active`, the rest rendering, in
  both load orders), `F6` (a variable named `state` reading the boolean field `recallRunning` is no
  flag, and the document refuses that instrument alone), `G5` (a definition held for taiknr's
  registration, refused alone in both load orders), `M1` (a declaration that opts in renders the format
  the flag picks). **pin** `M2` (a declaration naming no options is refused alone by the offered-key
  check — preservation, per `redgreen-derek.md` Gap 3). Two more tests sit with them. `H1` in both load
  orders, titled `H1 two flags in one instrument, registration before the read` and `H1 two flags in
  one instrument, registration after the read`, the registration emitted before `h.start` and from
  `afterSessionStart`: the document `{rowGap: 0, instruments: {recall: {label: "", format:
  "$taiknr.recallRunning", active: "$taiknr.archiving"}}, rows: [[{instrument: "recall"}],
  [{instrument: "model"}]]}`, the registration declaring both fields boolean with a variable of each name. The `rowGap: 0` is needed
  because the default gap draws an empty line between the two rows. Assert that `lines(session)` is
  `[placeholder(), "Model: anthropic/claude-opus-4"]` and, after `settle()`,
  `assert.deepEqual(session.notified, [{ message: 'pi-jefferson: instrument \"recall\" names two flags:
  $taiknr.archiving', type: "warning" }])`. The harness records `{message, type}`
  (`tests/session-harness.ts:45`), and the ledger delivers every warning with `type: "warning"`
  (`startup.ts:84`), as this file asserts it at `:397`. `lines` is the spike's helper
  (`redgreen-checks.ts:358-360`): `session.lines(80)`, each line stripped of terminal sequences and
  trailing space. It becomes a private function in this file. `J7`, titled
  `J7 a second composed variable across the two states is refused alone, after the read`, with the
  registration emitted from `afterSessionStart`, on the document `{rowGap: 0, instruments: {llm:
  {label: "", format: "$notice", active: "$taiknr.state"}}, rows: [[{instrument: "llm"}],
  [{instrument: "model"}]]}`. Assert that `lines(session)` is
  `[placeholder(), "Model: anthropic/claude-opus-4"]` and, after `settle()`,
  `assert.deepEqual(session.notified, [{ message: 'pi-jefferson: instrument \"llm\" names two
  composed variables: $taiknr.state', type: "warning" }])`. Boundary: the read before the
  registration and after it, a field only a later registration declares, a provider that never
  registers, a variable whose name is not the field's.
- [x] 5.2 `extensions/jefferson/registration-listener.ts`: move `fields.declare` before
  `registry.accept`, so the join the registration triggers sees that registration's own field
  declarations. Nothing else in the file changes, and no refusal, fault kind or warning moves: every
  refusal a registration can meet is decided before either statement runs.
- [x] 5.3 Group check: `pnpm typecheck` clean and `pnpm test` green. With 5.2 reverted and the rest of
  the change in place, `O1` and `H1`'s after-read run fail. `O1` renders the variable's own text; `H1`
  refuses for no flag instead of naming the second flag. Every other test passes, `O2` among them as the
  control. Restore 5.2 and confirm all green (measured: `pass 68 / fail 2` over the spike's checks plus
  these variants).

## 6. The last proof, and every proof re-run against the finished change

- [x] 6.1 `tests/jefferson.test.ts`: add one test beside "the jefferson command shows every variable and
  what it shows now" (`:39`), through the harness, carrying `redgreen P1` and asserting `P2`'s header.
  **pin**: green at `78ce638` and green with the change (measured). Setup: `useTempAgentDir` and
  `writeAgentDocument` with `recallState` (`label: "Recall:"`, `format: "$taiknr.recallRunning"`,
  `active: "on call"`, `inactive: "round over"`) in one row; emit taiknr's registration
  (`fields: {recallRunning: "boolean"}`, a `recallRunning` text variable that words true `deciding`) and
  a `jefferson:update` reporting true before `start`; then call
  `pi.commands.get("jefferson")!.handler("", …)`. Assert that the printed lines include
  `$taiknr.recallRunning  deciding`, that no line contains `on call`, and that the line after `$taiknr`
  matches `/^Variable\s+Shows$/`. So the report never consults an instrument's settings, and the words
  a row writes in `active` can never reach the `Shows` column, while the table keeps its layout.
  Boundary: nothing new — the value is the variable's own text.
- [x] 6.2 Re-run every group's proof against the finished code: `pnpm typecheck` clean and `pnpm test`
  green.
  - Every test present at `78ce638` still passes.
  - Every test marked pin stayed green.
  - Every label in the Scenario coverage table, plus Q4, Q5 and Q6, names at least one test, by title,
    that passes. There are two exceptions:
    - `R-N` names no test. Its proof is 1.1's compile-time tie: `pnpm typecheck` is clean with the tie
      in place, and either one-sided widening fails with TS2322 at the `tied` line (1.2).
    - `F1`, which its row marks as having no separate check, is proved by that row's `A1`.

  Which tests went red before their task's change is each task's own Verify step to record; 5.1 and 5.3
  name the tests written already green. Report the suite's totals. No expected total is stated, because
  a label may be proved by more than one test.
- [x] 6.3 Confirm the boundary held: `git diff --name-only 78ce638 -- extensions tests` lists exactly
  the File Boundary's paths. No Markdown file is under `extensions/` or `tests/`, and none of
  `design.md`'s explicitly-untouched files appears.
- [x] 6.4 Group check: `pnpm typecheck` clean, `pnpm test` green, and no test skipped.

## 7. Joel's live check

- [x] 7.1 *(Joel's. The writer never ticks it; the conductor ticks it with his observation in his own
  words, before the archive.)* From a scratch agent directory, never by editing
  `~/.pi/agent/pi-jefferson.json`, Joel configures his own `recallState` with `active` and `inactive`
  and watches the row change words across taiknr's two states. Source: `design.md`'s Migration Plan,
  "Before the merge" (2026-11-06, 2026-11-08); `michael-council-rulings.md` ruling 17.
  Observed 2026-11-30 in Joel's own `pi-jefferson.json` (instrument `taiknrActivity`, `active` an icon
  in `thinkingMax`, `inactive` empty), loaded from this worktree: the icon shows while taiknr's decision
  model scores a new message and clears when it finishes, once per message, as taiknr reports it.
  Joel: "Well then there's nothing to see here. These pipes are clean!!!"

## Scenario coverage

Every scenario in `specs/statusline/spec.md`, with the task that proves it and the `redgreen-derek.md`
label its test carries. A scenario with no check of its own is marked with the check that pins it.

| Requirement | Scenario | Task | Label |
|---|---|---|---|
| An instrument takes an active format and an inactive format | Joel's recall flag | 4.3 | A1 (with M1, O2; F1 has no separate check) |
| | A document that writes neither key | 3.9 | A2, pin |
| | A definition still writes a format | 3.9 | A3, pin |
| | One setting, two rows | 4.3 | A4 |
| The latest value the provider reported picks the format | A flag that starts and stops | 4.3 | B1 |
| | A provider's own wording is not what picks | 4.3 | B2 |
| | A value once reported stays in force | 4.3 | B3 |
| | The provider's own text is not consulted | 4.3 | B4 |
| The chosen format is the instrument's whole text | The whole text replaces the format | 4.3 | C1 |
| | An unavailable variable the chosen format does not name | 4.1 | C2 |
| | An unavailable variable the chosen format names | 4.1 | C3 |
| | Text the two states share | 4.3 | C1 pins it; the user writes the shared text into `active` |
| | The label still goes in front | 4.3 | C4 |
| | The style covers the chosen text | 4.3 | C5 |
| A flag with no reported value is not false | Before the provider's first report | 4.3 | D1 |
| | A provider that never reports | 4.3 | D2 |
| | A number is no value | 4.3 | D3 |
| One of the two formats written alone is enough | Only active written | 4.3 | E1 |
| | Only inactive written | 4.3 | E2 |
| | No warning for the missing key | 4.3 | E3 |
| The flag is the Boolean a provider's field declares | taiknr's recall flag | 4.3, 5.1 | A1, M1, O2 |
| | A flag a provider gives no number | 2.1, 4.5 | F2 |
| | A bar of a flag | 4.3 | F3 |
| | A number field is no flag | 5.1 | F4 |
| | A composed variable names no flag | 3.9 | F5 |
| | A field another name reads | 5.1 | F6 |
| An instrument that names no flag refuses the two keys | One of Jefferson's own instruments | 3.9 | G1 |
| | A document's own definition | 3.9 | G2 |
| | A provided instrument | 3.9 | G3 |
| | A key written beside a variable that is no flag | 3.9 | G4 |
| | A definition held for a provider's registration | 5.1 | G5 |
| | A key in a threshold the reader drops | 3.9 | G6, pin |
| An instrument answers to one flag | Two flags in one instrument | 3.9, 5.1 | H1 |
| | A second flag named in a bar | 3.9 | H2 |
| | A threshold's own key names another flag | 3.9 | H3 |
| | One flag named twice | 3.9 | H4 |
| | Two flags and neither key written | 3.9 | H5, pin |
| Each key's value is a format string | A settings object where a format belongs | 3.5 | I1 |
| | A format naming no variable | 3.5 | I2 |
| | A bad value on a provided instrument | 3.5 | I3 |
| | An empty string | 4.3 | I4 |
| Both keys are formats and take every rule a format takes | A colour per state | 4.3 | J1 |
| | A bar in one state | 4.4 | J2 |
| | Thresholds a state's bar makes acceptable | 3.7, 4.4 | J3 |
| | A timed piece in a state | 4.3 | J4 |
| | Whitespace at a key's edges | 4.3 | J5 |
| | A second bar across the two states | 3.1, 3.7 | J6 |
| | A second composed variable across the two states | 3.1, 3.7, 5.1 | J7 |
| | A composed variable a state names | 4.6 | J8 |
| The flag picks one state per sample | A fill that comes and goes with the flag | 4.1 (K1), and the fallback regression in 4.6 | K1 |
| | The state at two widths | 4.2 | K2 |
| | One instrument twice in a row | 4.1 | K3 |
| Inside a threshold the two keys layer as format does | A threshold that writes only a format | 4.3 | L1 |
| | A threshold's format where the top level writes one key | 4.3 | L2 |
| | A threshold's own two keys | 4.3 | L3 |
| | A key the threshold leaves out | 4.3 | L4 |
| A provided instrument takes the two keys by its opt-in | A declaration that opts in | 5.1 | M1 |
| | A declaration that does not opt in | 5.1 | M2, pin |
| | taiknr changes nothing | 4.3, 5.1 | A1 and B1, driven by a registration carrying only `fields` and `variables` |
| The offered keys and the contract's option list name the same keys | One list widened alone | 1.1, 1.2 | R-N, the compile-time tie `pnpm typecheck` runs |
| The check waits for the flag's field declarations | The provider's first registration arrives after the read | 5.1, 5.3 | O1 |
| | The provider's first registration arrives before the read | 5.1 | O2 |
| | A boolean field a later registration declares | 5.1 | O3 |
| | A second flag a later registration declares | 5.1 | O4 |
| | A provider that never registers | 3.7, 5.1 | O5 |
| A flag's Shows line stays the variable's own text | The recall flag while it is true | 6.1 | P1, pin, in `tests/jefferson.test.ts` |
| | The tables keep their layout | 6.1 | P2, pin, asserted by 6.1's test |

Three checks prove design rows rather than a scenario: `Q4` (3.7) the provider-name fault over a
state's key, `Q5` (4.3) a contained fault while picking, and `Q6` (3.5) a value in a threshold the
reader drops.
