# Tasks

Every task names the behavioural test that fails before its code and the way the task is verified. A
test's label is the check in `redgreen-derek.md` that went red at the base commit and green on the
spike build. Where the spike built no check for a behaviour, the task says so and cites the section of
`redgreen-derek.md` that records it as unbuilt, so the red is stated rather than assumed.

Vocabulary follows ADR 0015: a row holds instruments, and an instrument names variables. No task
introduces "cell", "entry", "module" or "widget" into a user-facing name, an option, a warning or a
document sentence.

Markdown documentation is not a task. `docs/`, `AGENTS.md`, `ARCHITECTURE.md` and the ADRs are
Bambadjan's docs pass, which follows Implement. The Migration Plan's re-diff gate and the merge happen
after this branch's PR and are not tasks either.

This is **part 1 of two**, split from `custom-instruments` on 2026-11-30 by
`.pi/marbleization/custom-instruments/split-plan.md`. Groups 1 and 3, and tasks 2.11, 2.12 and 4.6,
are `custom-instruments`' (part 2). Their numbers stay unused here, and no task is renumbered, so every
reference in this file and in the design stays valid. The deleted numbers are 2.18, 4.2, 5.2 and 5.5.

A case written before the task that creates what it imports loads that module inside its body with
`await import(...)`, as `tests/instrument.test.ts:77` does. Its file keeps loading, and only the case is
red until then. A static import of a missing export fails every test in the file.

Where a case is restated on a shipped instrument (S2, S4c), the label's recorded red was measured on a
definition, so the task states its own red.

## File Boundary

### Create

| Path | What it holds and why |
|---|---|
| `extensions/jefferson/components/variables/variable.ts` | The variable model: one variable's text, forms, colour, number and composed set, the three-way answer a lookup gives, and the one key builder. Its imports follow extension-source-layout's “A grouping directory this change adds has a stated rule”. |
| `extensions/jefferson/components/variables/model.ts` | `$provider` and `$model`. |
| `extensions/jefferson/components/variables/thinking.ts` | `$thinking` and the level's colour as its foreground. |
| `extensions/jefferson/components/variables/context.ts` | `$contextTokens`, `$contextWindow`, `$contextPercent`. |
| `extensions/jefferson/components/variables/tokens.ts` | `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, `$totalTokens`. |
| `extensions/jefferson/components/variables/cost.ts` | `$cost`. |
| `extensions/jefferson/components/variables/session.ts` | `$sessionName`. |
| `extensions/jefferson/components/variables/path.ts` | `$path` and its three forms, `base` (the bare value), `absolute` and `relative`. |
| `extensions/jefferson/components/variables/branch.ts` | `$branch`. |
| `extensions/jefferson/components/variables/status.ts` | `$status`. |
| `extensions/jefferson/components/variables/notice.ts` | The composed `$notice`: its `select`, its `values`, its one default text per kind, and the `warning` foreground `components/instruments/notice.ts`'s `variableFg` gave it. No instant: that is part 2's. |
| `extensions/jefferson/components/variables/compact-count.ts` | The count formatter `context.ts` and `tokens.ts` share, moved from `components/instruments/`. |
| `tests/lookup.ts` | The suite's two lookups. `answering(table)` answers each own key of `table` (`Object.hasOwn`) with its entry and any other name `{ kind: "unknown" }`; it is the parse's own cases' input, because their subject is how the parse reads each of the three answers (2.5). `lookupWith(jefferson = {}, providers = {})` builds `createRegistry()`, accepts `"jefferson"` with `{ ...SHIPPED.variables, ...jefferson }` and `SHIPPED.instruments`, then each provider's set with no declarations, and returns `name => registry.variable(name)`; it is the lookup every case that renders a variable reads (2.8). |
| `tests/fixtures/sample-provider/spelling.mts` | The extension-name type check's proof: two unspellable names behind `@ts-expect-error` and one that compiles. |

### Modify

| Path | What changes and why |
|---|---|
| `extensions/jefferson/instrument-contract.ts` | The published types: `Registration`, `ProvidedDeclaration`, `VariableDeclaration`, `ContractVariable`, `ComposedSet`, `SpelledExtension`. `ContractDeclaration` and `ComposedFormat` go. Types only. |
| `extensions/jefferson/format.ts` | The language: one name grammar, `$bar(name)`, a lookup taken as a parameter, forms and colour and composed set read from the variable, one inspector over an instrument's formats, and the three-way namespaced answer. `resolveFormat` still returns a string. |
| `extensions/jefferson/thresholds.ts` | The bar's number into a state: `stateAt` takes the normalised number, and its own `?? 0` and negative-reading rule move to the normaliser (design D7). |
| `extensions/jefferson/configuration.ts` | The read: parse before the key check, the derived key policy, D20's refusal, the join and its namespace watches (D12), `pendingNamespaces`, and the one provider-dependent check. Its notice gate, `noticeSeconds` and `declaredSeconds` stay as they are: they are part 2's. |
| `extensions/jefferson/registration.ts` | The registry: one variable set per extension, instruments and watches keyed by extension and full name, one lookup over every accepted set, `hasRegistration`, the commit order inside `accept`, and `watchExtension`. |
| `extensions/jefferson/registration-listener.ts` | The boundary: the registration's new shape, the copy tables, the retired members, the unspellable names, the second registration carrying variables, and the registration's own checks. `OwnRegistration` gains `variables`, `AcceptedRegistration` (`:35`) gains `variables`, and both `accept` calls (`:356`, `:377`) pass it (2.8). |
| `extensions/jefferson/startup.ts` | The composition root: posts Jefferson's payload and prints the namespace warning. It keeps `noticeGate: NOTICE_GATE` and `noticeSeconds`; its `ConfigurationSource` literal supplies `variable` (2.10) and `watchExtension` (4.5). |
| `extensions/jefferson/shipped.ts` | Jefferson's payload: `SHIPPED`'s declarations plus the assembled shared set, exported as what startup posts. It keeps `NOTICE_GATE`. |
| `extensions/jefferson/components/instruments/instrument.ts` | The internal declaration: a name, a default format, a default label, the keys it offers and `fills`. The retired members leave it: `variables`, `variableForms`, `variableFg` and `composed` in 2.2, `bar` in 2.17. It keeps `shownUntil?` (`:41`). `VariableForm` and `ComposedFormat` are deleted in 2.2, and `OFFERED_OPTIONS` is created in 5.3. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | The seam: bind against the lookup, find the instrument's one bar variable from the inspector, normalise once per sample, adapt a provided declaration and a registration's variable set in two adapters, `adaptProvidedDeclaration` and `adaptProvidedVariables` (2.9), wrap the instruments whose list holds a provider's variable, and scope `containProvided` to the instrument's namespaces. It keeps the whole-text `timed()` wrap. `formats-without-composed` (`:97`, `:211`) retires in 2.4 and `option-without-bar` (`:96`, `:206`) in 2.17. |
| `extensions/jefferson/components/instruments/model.ts` | Declaration only; its resolvers and colour move to `components/variables/model.ts`. |
| `extensions/jefferson/components/instruments/thinking.ts` | Declaration only; its resolver and colour move to `components/variables/thinking.ts`. |
| `extensions/jefferson/components/instruments/context.ts` | Declaration only; its resolvers and numbers move to `components/variables/context.ts`. |
| `extensions/jefferson/components/instruments/tokens.ts` | Declaration only; its resolvers and numbers move to `components/variables/tokens.ts`. |
| `extensions/jefferson/components/instruments/cost.ts` | Declaration only; its resolver moves to `components/variables/cost.ts`. |
| `extensions/jefferson/components/instruments/session.ts` | Declaration only; its resolver moves to `components/variables/session.ts`. |
| `extensions/jefferson/components/instruments/path.ts` | Declaration only; its resolver and forms move to `components/variables/path.ts`. |
| `extensions/jefferson/components/instruments/branch.ts` | Declaration only; its resolver moves to `components/variables/branch.ts`. |
| `extensions/jefferson/components/instruments/status.ts` | Declaration only; its resolver moves to `components/variables/status.ts`. |
| `extensions/jefferson/components/instruments/notice.ts` (the instrument) | Declaration only: its kind texts and value names move to `components/variables/notice.ts`, and its `variableFg` (`:38`) moves there as `$notice`'s `foreground` in 2.2. Its default format stays `$notice`, and it keeps `seconds`, `shownUntil` (`:41`) and `NOTICE_SECONDS` (`:6`). |
| `extensions/jefferson/components/instruments/blank.ts` | Keeps its name, placeholder format and `fills`; the retired `variables` member leaves it. |
| `extensions/jefferson/components/visuals/bar.ts` | The bar: one normaliser (the rule statusline's “A bar of a value that is no number draws empty” states) and the drawing, which never sees `NaN`. Imports nothing of this package. |
| `tests/format.test.ts` | The name grammar's sentence, the `$bar` grammar, and every call the new signatures break. Every `Readings` literal needs no new member in this part. `:683-687`'s `resolvePlain` case passes the composed set (2.19). |
| `tests/row-renderer.test.ts` | The fill answer and the bar's scenarios; every call the new signatures break is 2.19 (h). |
| `tests/session-data-feed.test.ts` | Its one `instrumentBindings` call (`:304`) takes the lookup (2.19 (h)). |
| `tests/registration.test.ts` | The registry's variable sets and lookup, the arrival's copy, the retired members' sentences, and the boundary's `then`-getter escape. Its `own: { …, instruments: SHIPPED }` literals move to the payload (2.8). |
| `tests/configuration.test.ts` | The document's read: the set's names, the key policy, D20's refusals, and the provider-dependent check. Its two `registry.accept` calls: `:1029` adds `boom` as the `shipped.ts` Exports row states (2.8), and `:963` takes taiknr's set (2.19 (h)). |
| `tests/instrument.test.ts` | The shipped declarations and the keys each offers. `shapes` (`:43-55`) and the test that pins the declarations (`:84-92`) are rewritten in 2.2, its `SHIPPED` imports read the payload's `instruments` (2.8), and every call the new signatures break is 2.19 (h). |
| `tests/jefferson.test.ts` | The export pin follows every file and export this change adds, moves or removes; each task that changes a file's runtime exports edits that file's row (see "Pin rows"); and 2.1's import test and its source-inspection pins sit beside A60. |
| `tests/thresholds.test.ts` | The one normalised number into a state, and A16, A17 and A18 migrated one by one (2.16): A16 keeps its title and loses its `-0.1` line, A17 keeps its title and reads through `percentDrawn`, and A18 is renamed to the negative reading's own outcome. |
| `tests/notice.test.ts` | Its `compactCount` import follows the move, and its kind-format tests stay green. |
| `tests/configuration-source.ts` | The helper takes an optional `jefferson` set, `{}` by default, and accepts Jefferson's payload as the `shipped.ts` Exports row gives (2.8), adds `variable: name => registry.variable(name)` (2.10) and `watchExtension: registry.watchExtension` (4.5). It keeps `noticeGate` (`:32`); `expired` and `notices.named` are part 2's. |
| `tests/shipped-instrument.ts` | `shippedInstrument(name)` returns `SHIPPED.instruments.find(declaration => declaration.name === (name.includes(".") ? name : \`jefferson.default.${name}\`))` (2.8). |
| `tests/fixtures/sample-provider/provider.mts` | The new declaration shape, migrated in 2.3, its extension renamed `sample_provider`, the only spelling a format can write (M31, T14). |
| `tests/fixtures/sample-provider/reserved.mts` | The new declaration shape, migrated in 2.3. The packaging step requires its TS2344, the reserved name's. |
| `tests/fixtures/sample-provider/tsconfig.json` | `include` gains `spelling.mts` beside `provider.mts`. |

### Delete

| Path | Why |
|---|---|
| `extensions/jefferson/components/instruments/compact-count.ts` | Moved to `components/variables/compact-count.ts`, where the two datum groups that share it live. |

## Exports and signatures

This section is the one home for the names this change settles. Where design already pins a name, the
row cites design instead of restating it. Every new export has a consumer named in its row.

### New files

- `components/variables/variable.ts`
  - Runtime exports:
    - `OWN_EXTENSION`, the extension whose variables a bare name means, and the one home of that
      fact. Readers: the two key functions below, `format.ts`'s own-name rule, and
      `registration.ts`'s `normalizeName`, `isProvidedName` and `clearProvided`.
    - `variableKey(extension: string, name: string): string`. It returns the bare name for
      `jefferson` and `<extension>.<name>` for any other extension. Readers: `registration.ts` and
      `instrument-binding.ts`.
    - `splitVariableKey(full: string): { extension: string; name: string }`. It answers the extension
      a full name belongs to and the bare name it is that extension's own key for. Readers:
      `format.ts`, `registration.ts`, `registration-listener.ts` and `instrument-binding.ts`.
  - Types: D3's `InternalVariable`; `Answer`
    (`{ kind: "known"; full: string; variable: InternalVariable } | { kind: "unknown" } | { kind: "pending"; namespace: string }`);
    and `VariableLookup` (`(name: string) => Answer`).
- Each datum file exports one value, `<group>Variables`: `modelVariables`, `thinkingVariables`,
  `contextVariables`, `tokensVariables`, `costVariables`, `sessionVariables`, `pathVariables`,
  `branchVariables`, `statusVariables`, `noticeVariables`. Each is
  `Readonly<Record<string, InternalVariable>>`, keyed by bare name. Reader: `shipped.ts`.
- `components/variables/compact-count.ts`: `compactCount`, unchanged.
- `tests/lookup.ts`, whose File Boundary row says what each does:
  - `answering(table: Readonly<Record<string, Answer>>): VariableLookup`, keyed by full name, so a
    case's table holds a `known`, `unknown` or `pending` answer as written;
  - `lookupWith(jefferson: Readonly<Record<string, InternalVariable>> = {}, providers: Readonly<Record<string, Readonly<Record<string, InternalVariable>>>> = {}): VariableLookup`,
    whose `providers` maps each extension to the set it accepts with no declarations.
- `tests/fixtures/sample-provider/spelling.mts`: no runtime export; a compile-time proof.

### Modified files

- `components/visuals/bar.ts`
  - Exports: `drawBar` and `percentDrawn(reading: unknown): number`, which is D7's normaliser.
  - `drawBar`'s `percent` parameter becomes `number`.
- `format.ts`
  - Exports: `collapse`, `foregroundCheck`, `inspectFormats`, `namesJeffersonComposed`, `parseFormat`,
    `parsePlain`, `providerNameFault`, `resolveFormat`, `resolvePlain`, `validateStyle`.
  - `parseFormat(lookup: VariableLookup, format: string, check: ForegroundCheck): Parsed`, with the
    lookup 2.5 hands it. `Parsed` is exported as
    `{ readonly segments: FormatSegment[]; readonly names: readonly string[]; readonly bar: string | undefined; readonly pending: readonly string[] }`.
    `names` holds every name the format writes, by full name, in order and without repeats: each
    `$name` and each `$bar(name)` argument. `bar` is the `$bar(...)` argument's full name. `pending`
    holds each namespace whose answer was pending, in order and without repeats. Every key is always
    present, `bar` included, because `layerThreshold` merges a record one level deep
    (`thresholds.ts:54-61`), so a threshold's `Parsed` that omitted `bar` would keep the top level's.
  - `FormatSegment`'s `{ kind: "bar" }` (`format.ts:15`) becomes `{ kind: "bar"; name: string }` in
    2.13, where `name` is the argument's full name. No segment kind is added in this part.
  - `resolveFormat(lookup, segments, style, readings, width, theme, { preResolved?, bar? }): string`.
    The lookup is 2.10's, and the options are one object in place of today's trailing positionals. In
    2.16 `bar` becomes `{ number: number; fill: ThemeStyle }`, carrying D7's normalised number. A bar
    segment with no `bar`, or whose variable's text is unknown, renders nothing (D7, 'What the bar's slot
    reads').
  - `preResolved` is keyed by a variable's full name, the `name` a variable segment carries.
  - `parsePlain(values: readonly string[], kind: string, format: string): FormatSegment[]`, created in
    2.5, which moves every plain-mode call to it. `parseFormat` takes no plain mode once it does.
  - `resolvePlain(composed: ComposedSet<Readings>, segments: FormatSegment[], readings: Readings): string`
    (the kind text resolved against the set's `values`). It stays exported, at `format.ts:244` today,
    and `instrument-binding.ts:436` and `tests/format.test.ts:8` read it.
  - `inspectFormats(parsed: readonly Parsed[], lookup: VariableLookup)` returns either
    `{ names: readonly string[]; bar: string | undefined; composed: string | undefined }` or
    `{ refused: "second-bar" | "second-composed"; second: string }` (D8).
    2.5 creates it. The binding (2.9) and the read (2.10) read it, and its pin row lands in 2.20.
  - `namesJeffersonComposed(parsed: readonly Parsed[], lookup: VariableLookup): boolean` is D20's one
    predicate, beside `inspectFormats`; D20's 'The mechanism' states its rule. 5.7 creates it;
    `configuration.ts` and `registration-listener.ts` read it, and its pin row lands in 5.7.
  - `providerNameFault(parsed: readonly Parsed[], lookup: VariableLookup, namespaces: readonly string[]): string | undefined`
    is the one home of D12's provider-name rules. 2.9 creates it; the vet (2.9) and D12's check (4.5)
    read it, and its pin row lands in 2.20.
- `components/instruments/instrument.ts`
  - Exports: `DEFAULT_CELL_TEXT`, `FOUNDATIONAL_OPTIONS`, `OFFERED_OPTIONS`. `OFFERED_OPTIONS` is D8's
    one constant: the foundational keys plus `thresholds`, `fill` and `formats`, and 5.3 creates it. Its
    readers are the ten other shipped declarations, `notice`'s own list (which adds `seconds`), and
    `adaptProvidedDeclaration`'s accepted option names.
  - `BAR_OPTIONS` is deleted in 5.3.
  - `InstrumentDeclaration` loses `variables`, `variableForms`, `variableFg` and `composed` in 2.2 and
    `bar` in 2.17; `VariableForm` and `ComposedFormat` are deleted in 2.2. `shownUntil?` stays.
- `components/instruments/notice.ts`: `notice` and `NOTICE_SECONDS`. From 5.3, `notice.options` is
  `Object.freeze([...OFFERED_OPTIONS, "seconds"])`, the only shipped list holding a key outside
  `OFFERED_OPTIONS`.
- `shipped.ts`
  - Exports: `FALLBACK`, `SHIPPED` and `NOTICE_GATE`. `NOTICE_GATE` stays: the notice's gate is part
    2's to remove.
  - `SHIPPED` becomes Jefferson's registration payload,
    `{ extension: "jefferson", variables, instruments }`, assembled in 2.8. Its readers, and what each
    reads: `startup.ts:47` passes `own: SHIPPED`; `tests/configuration-source.ts:23` calls
    `registry.accept("jefferson", { ...SHIPPED.variables, ...jefferson }, SHIPPED.instruments)`, where
    `jefferson` is the helper's optional set, `{}` by default, and its one caller is 'A6 Jefferson's own
    instrument renders unwrapped'; `tests/shipped-instrument.ts:6`
    reads `SHIPPED.instruments`; `tests/lookup.ts`'s `lookupWith` reads both members (2.8);
    'A6 Jefferson's own instrument renders unwrapped' (`tests/configuration.test.ts:1016`) passes
    `jefferson: { boom: { text: () => { throw new Error("Jefferson's own defect"); } } }` to the helper,
    and its `boom` declaration keeps `name`, `defaultFormat: "$boom"` and `options`;
    `tests/configuration.test.ts:1029` becomes `registry.accept("jefferson", undefined, [boom])`, and in
    that file the `SHIPPED` import at `:23` goes, because `:1029` was its only reader;
    `tests/instrument.test.ts:113` reads `SHIPPED.instruments`; `:556`'s test is 2.17's to delete, so it
    does not move; 2.1's pin 'each shipped default format and default label is spelled once, under
    components/instruments/' in `tests/jefferson.test.ts` iterates `SHIPPED.instruments`;
    `tests/registration.test.ts:782` and `:2120` pass `own: SHIPPED`, and `:2122` iterates
    `SHIPPED.instruments`.
- `configuration.ts`
  - Runtime exports are unchanged.
  - `ConfigurationSource` gains `variable: VariableLookup` (2.10) and
    `watchExtension(extension: string, apply: () => void): void` (4.5). It keeps `noticeGate`.
  - `Configuration` gains `pendingNamespaces: readonly PendingNamespace[]`, where
    `PendingNamespace` is `{ written: string; extension: string }`, declared beside `UnknownName`
    (4.5). It keeps `noticeSeconds`.
  - `acceptedWarning(path, unknownNames, pendingNamespaces)` composes D13's `namespace-unregistered`
    sentence for each pending namespace, after the unknown-name parts, joined as today (4.5). The
    third parameter is required and has no default, and D12's duplicate rule and the sentence's
    quoting are its.
- `data/session-data-store.ts`: **unchanged** in this part.
- `footer-setup.ts`: **unchanged** in this part.
- `registration.ts`
  - `accept(extension: string, variables: Readonly<Record<string, InternalVariable>> | undefined, declarations: readonly InstrumentDeclaration[]): void`.
    It never refuses (`registration.ts:30-31` stays true). It fixes the extension's set only when the
    extension has none: `variables ?? {}` on its first accepted registration this session, and a later
    registration's `undefined` keeps the held set. Its `variables` parameter is required and has no
    default; every call site passes it, and 2.8 and 2.19 (h) name them.
  - `variable(name: string): Answer` and `watchExtension(extension: string, apply: () => void): void`
    are added, and `hasRegistration` is kept.
- `registration-listener.ts`
  - The runtime export is unchanged.
  - `OwnRegistration` gains `variables` (2.8), and `AcceptedRegistration` (`:35`) gains `variables`
    (2.8). The retired-member constant and its `RetiredMember` union are private to the module (2.4).
- `components/instruments/instrument-binding.ts`
  - Its runtime exports gain `adaptProvidedVariables` (2.9), whose pin row lands in 2.20. The other
    names stay, and these signatures change.
  - `instrumentBindings(check: ForegroundCheck, lookup: VariableLookup, configured: ReadonlyMap<string, ConfiguredInstrument> = new Map()): (declaration: InstrumentDeclaration) => BoundInstrument`
    (2.9). `configuration.ts:637` and `:709` pass `source.variable` (2.10).
  - `ConfiguredInstrument`'s `segments?: FormatSegment[]` becomes `parsed?: Parsed`. The binding reads
    it from 2.9, and `configuration.ts` writes it from 2.10.
  - These are unchanged: `formats?: Record<string, FormatSegment[]>` (what `parsePlain` returns),
    `style`, `label`, `fill` and `thresholds`. `InstrumentSettings` stays
    `Omit<ConfiguredInstrument, "thresholds">`.
  - Two adapters replace the one, both in 2.9.
    - `adaptProvidedDeclaration(name: string, declaration: ProvidedDeclaration): InstrumentDeclaration | ProvidedRefusal`
      keeps its name and adapts only the declaration's own members, with four checks in this order:
      `fills` (`member-unusable`, `instrument-binding.ts:173-175`); `options` (`member-unusable`,
      `:195-198`); each option name (`option-unimplemented`), the first offending name deciding, an
      accepted name being a foundational key, `thresholds`, `fill` or `formats`, read from
      `OFFERED_OPTIONS` once 5.3 creates it; and `defaultLabel` (`label-not-string`, `:296`). It
      returns `{ name, defaultFormat, defaultLabel?, fills?, options }`, with `options` built as `:286`
      builds it, and it parses nothing.
    - `ProvidedRefusal` becomes
      `{ refused: "member-unusable"; member: "fills" | "options" } | { refused: "option-unimplemented"; option: string } | { refused: "label-not-string" }`.
    - `adaptProvidedVariables(extension: string, variables: Readonly<Record<string, VariableDeclaration>>, view: () => ReadingsView, record: (fault: Fault) => void): Readonly<Record<string, InternalVariable>>`
      adapts a registration's set: it wraps each function in today's guard (`:136-167`), records
      D13's provider-variable row under the scope `variable:<ext>.<name>`, and never refuses, because
      the vet judges each variable before it runs (4.3). Its `number` answers as D7's 'What the bar's
      slot reads' states.
  - `BoundInstrument` gains `namespaces: readonly string[]`, and
    `containProvided(instrument, namespaces, record)` takes them (4.4).

### Pin rows

`tests/jefferson.test.ts`'s pin (`:232-296`, its rows at `:234-279`) compares exact key sets. Outside group 2, a task that adds
or removes a shipped file's runtime export edits that file's row in the same task. Group 2 is one
span, so its rows land together in 2.20, and 6.4 checks every row against this section.

## Scenario proof map

This section is the one home for which case proves which scenario. It has one row per
`#### Scenario:` header in this change's three deltas, REMOVED blocks skipped. The rows are generated
from the deltas, so every row's `Scenario` cell is a title a delta states.

A row's `Task` names the task whose text writes the case, then the task that turns it green when that
is a different task (`5.1, 5.3`). When both tasks are in group 2, the cell names only the writing task, because inside the span the tasks' Verify lines say where a case passes (council-readiness-RDY1-11). A row whose case a later group extends names both (`2.1, 4.5`). A task that only migrates a base case's fixture is named alone.
`base` means no task's text names the case's test.

**The file.** A requirement's header row names the test file its rows' cases sit in, and a row whose
case sits in another file carries a path prefix, for example
`tests/row-renderer.test.ts: The columns come back`. A header names a file at least one of its rows'
cases sits in. A case proved by a CI step or by inspection names that step instead.

**Each row is exactly one of three kinds.**

- **(a) A live base test that no task's text names.** The Task cell is `base`, and the Test cell is
  `base: <title>`: the title of the live `test(...)` that holds the proving assertion, in the row's file.
- **(b) A live base test a task changes.** The Task cell names that task, and that task's text quotes
  the test's title or names its file.
- **(c) A case this change writes.** The Task cell names the writing task, then the task that turns it
  green when that differs. The Test cell is the scenario's title, prefixed by its redgreen label only
  where `redgreen-derek.md` records that label for that scenario.

A row's test holds the outcome its scenario's THEN states, on the scenario's case or one the same rule
decides. A clause the THEN shares with another scenario of these deltas is that scenario's row's to
prove. A `render` case in `tests/instrument.test.ts` binds `label: ""` (`tests/instrument.test.ts:75-82`),
so it observes no label and cannot tell a datum the store reads as unknown from a known empty text.
Where a test that renders the label holds every clause of the THEN on its case, the row cites that test.

**The check.** This script, run from the repository root, must print nothing before the plan returns
to review. It reads only this file and `tests/*.ts`. It reads the map's cells, the task texts and the
`test(...)` titles, and never a test's assertions or its result. Renaming one `base:` title prints that
row's one line and exits 1 (measured). Whether each row's test passes, and whether it holds its
scenario as the kinds above state, is 6.2's walk.

```python
#!/usr/bin/env python3
"""Proof-map check for openspec/changes/shared-variables/tasks.md. Run from the repository root.
Prints one line per miss and exits 1 if any; prints nothing and exits 0 when the map is clean."""
import re, sys, glob
tasks = open("openspec/changes/shared-variables/tasks.md").read()
body = {m.group(1): m.group(2) for m in re.finditer(r"^- \[[ x]\] (\d+\.\d+) (.*)$", tasks, re.M)}
mp = tasks.split("## Scenario proof map", 1)[1].split("\n## 2.", 1)[0]
titles = {}
for f in glob.glob("tests/*.ts"):
    titles[f] = set(m.group(2) for m in re.finditer(r"\btest\(\s*([\"'`])(.*?)\1\s*,", open(f).read(), re.S))
every = " ".join(body.values())
gone = set(re.findall(r"[Dd]elete the test '(.+?)' \(`tests/", every)) | set(re.findall(r"[Rr]ename the test '(.+?)' to '.+?' \(`tests/", every))
QUOTES = (("'", "'"), ("\u2018", "\u2019"), ("\u201c", "\u201d"), ('"', '"'))
misses = []; files = []; section = None
for line in mp.splitlines():
    if line.startswith("### "): section = line[4:]; continue
    if not line.startswith("| ") or line.startswith("| Scenario") or line.startswith("|---"): continue
    scen, task, test = [c.strip() for c in line.strip().strip("|").split("|")][:3]
    if scen.startswith("**"):
        files = re.findall(r"`(tests/[^`]+\.ts)`", test); continue
    where = f"{section} / {scen}"
    if test.startswith("the CI ") or test.startswith("`tests/fixtures/"): continue   # CI step or fixture compile
    m = re.match(r"(?:base: )?`?(tests/[\w.-]+\.ts)`?: (.*)$", test.removeprefix("base: "))
    based = test.startswith("base: ")
    title = test.removeprefix("base: ")
    if m: f, title = m.group(1), m.group(2)
    elif len(files) == 1: f = files[0]
    else: misses.append(f"{where}: no single file (requirement names {files}; give the cell a path prefix)"); continue
    if any(title.startswith(q) and title.endswith(r) for q, r in QUOTES):
        misses.append(f"{where}: a Test cell is the exact title and takes no quotes: {title!r}"); continue
    if title in gone: misses.append(f"{where}: a task deletes or renames this test: {title!r}"); continue
    live = title in titles.get(f, set())
    ids = re.findall(r"\d+\.\d+", task)
    if task == "base":
        if not based: misses.append(f"{where}: Task is base but the Test cell has no base: prefix")
        if not live: misses.append(f"{where}: base title is not a test( title in {f}: {title!r}")
        named_by = [i for i, t in body.items() if any(q + title + r in t for q, r in QUOTES)]
        if named_by: misses.append(f"{where}: task {named_by[0]} quotes {title!r}, so the row is not base")
        continue
    if not ids: misses.append(f"{where}: no Task"); continue
    if based: misses.append(f"{where}: Task {task} names a task, so the Test cell takes no base: prefix")
    text = body.get(ids[0], "")
    quoted = lambda t: any(q + t + r in text for q, r in QUOTES)
    if live:                                            # a base test the named task changes
        if not (quoted(title) or f"`{f}" in text):
            misses.append(f"{where}: task {ids[0]} neither quotes {title!r} nor names {f}; the row is base")
        continue
    label = re.match(r"(S\d+[a-d]?) (.*)", title)
    if not (quoted(title) or (label and (f"**{label.group(1)}**" in text or quoted(label.group(2))))):
        misses.append(f"{where}: neither a test( title in {f} nor quoted in task {ids[0]}'s text: {title!r}"); continue
    named = set(re.findall(r"`(tests/[\w.-]+\.test\.ts)", text))
    if named and f not in named:
        misses.append(f"{where}: task {ids[0]} writes its cases in {sorted(named)}, not the row's {f}")
print("\n".join(misses)); sys.exit(1 if misses else 0)
```

### statusline

| Scenario | Task | Test |
|---|---|---|
| **The thinking level's colour follows the variable** | | `tests/configuration.test.ts` |
| The level changes | base | base: tests/instrument.test.ts: model and thinking default formats render their declared text |
| Every level has its color | base | base: tests/instrument.test.ts: every thinking level renders its level text in that level's own thinking foreground |
| The theme changes | base | base: the level's token resolves against the theme passed to each render |
| A configured foreground | base | base: a configured foreground does not beat the level's color |
| A configured background and attributes | base | base: a configured background and boolean attributes survive on the level |
| Text outside the level | base | base: only the level segment is recolored |
| A level outside the seven | base | base: a level outside the seven keeps the instrument's own style |
| A colour in the format | base | base: tests/instrument.test.ts: the thinking level's own colour holds until the format names one |
| The level's colour in another instrument | 2.10 | The level's colour in another instrument |
| **A variable is shared, and any instrument may name it** | | `tests/configuration.test.ts` |
| One datum, three instruments | 2.10 | One datum, three instruments |
| Another provider's variable | 2.10 | Another provider's variable |
| An instrument's own variables | 2.1 | An instrument's own variables |
| **A variable's name carries at most one namespace** | 2.5 | `tests/format.test.ts` |
| A full stop after a name | 2.5 | A full stop after a name |
| An escaped dot | 2.5 | An escaped dot |
| A dot and a name after it | 4.1 | tests/configuration.test.ts: A dot and a name after it |
| Two levels | 2.5 | Two levels |
| A name under Jefferson's | 2.5 | A name under Jefferson's |
| The name run reads past the dot | 2.5 | The name run reads past the dot |
| **Jefferson's variables are the bare names** | 2.5 | `tests/configuration.test.ts` |
| A retired name | 2.1 | S1a A retired name |
| One shared name for one datum | 2.10 | One shared name for one datum |
| A name an instrument used to own | 2.1 | A name an instrument used to own |
| A notice kind's own values stay local | 2.1 | A notice kind's own values stay local |
| A name with two meanings | 2.1 | A name with two meanings |
| **Nine of Jefferson's variables carry a number** | 2.13 | `tests/configuration.test.ts` |
| A bar of a cost | 2.13 | A bar of a cost |
| **$bar names the variable it draws** | 2.13 | `tests/format.test.ts` |
| A bar of a percentage | 2.15 | bar takes the fourteen columns left by six columns of prose |
| A bare bar | 2.13 | S4a A bare bar |
| An empty argument | 2.13 | An empty argument |
| An unclosed argument | 2.13 | An unclosed argument |
| A space inside the argument | 2.13 | A space inside the argument |
| Two arguments | 2.13 | Two arguments |
| An escaped bar | 2.13 | An escaped bar |
| A provider's variable inside the bar | 4.1 | tests/configuration.test.ts: A provider's variable inside the bar |
| A bar of a count | 2.13 | tests/configuration.test.ts: A bar of a count |
| A modifier on a bar | 2.13 | A modifier on a bar |
| **A bar of a value that is no number draws empty** | 2.14 | `tests/format.test.ts` |
| A bar of a value that is no number | 2.13 | tests/configuration.test.ts: A bar of a value that is no number |
| A bar of a composed variable | 2.13 | tests/configuration.test.ts: A bar of a composed variable |
| A number the store holds | base | base: bar-only formats fill their cell with clamped and floored pressure |
| A number above 100 | 2.16 | S5c A number above 100 |
| A number below 0 | 2.16 | S5a A number below 0 |
| A NaN reading | 2.16 | S5b A NaN reading |
| A null reading with a known text | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| **A bar's name is the one its thresholds watch** | 2.16 | `tests/format.test.ts` |
| Thresholds on another instrument's bar | 5.1, 5.3 | tests/configuration.test.ts: Thresholds on another instrument's bar |
| A threshold whose own format draws the bar | 2.16 | tests/configuration.test.ts: A threshold whose own format draws the bar |
| A bar with no list written | 2.19 | the default thresholds replace only the foreground, from seventy and from ninety |
| Two distinct bar arguments across states | 2.16 | tests/configuration.test.ts: Two distinct bar arguments across states |
| A top level with no bar and a threshold that draws one | base | base: tests/instrument.test.ts: A48 a threshold's format decides whether the instrument fills, at any width |
| **An instrument takes thresholds and fill only when a format draws a bar** | 5.3 | `tests/configuration.test.ts` |
| Thresholds with no bar | 5.1, 5.3 | S7b Thresholds with no bar |
| **formats belongs to the instrument whose formats name a composed variable** | 5.3 | `tests/configuration.test.ts` |
| formats on an instrument with no composed variable | 5.1, 5.3 | S7a formats on an instrument with no composed variable |
| A written format that drops the default's composed variable | 5.1, 5.3 | A written format that drops the default's composed variable |
| A provided instrument's formats over Jefferson's variables | 5.4 | A provided instrument's formats over Jefferson's variables |
| **A provider's variable is checked when both are in hand** | 4.5 | `tests/configuration.test.ts` |
| The extension registered before the read | 2.1, 4.5 | The extension registered before the read |
| The extension not yet registered | 4.1 | The extension not yet registered |
| The extension registers later | 4.1 | tests/registration.test.ts: The extension registers later |
| Still unregistered at startup | 4.1 | tests/registration.test.ts: Still unregistered at startup |
| The extension's registration is refused | 4.1 | The extension's registration is refused |
| A fault that needs no provider | 2.19 | the document surfaces the unknown-variable guard's full message |
| Two extensions, in either order | 4.1 | Two extensions, in either order |
| A provided instrument's own variable's form, registered late | 4.1, 4.5 | A provided instrument's own variable's form, registered late |
| A provider's composed variable, in either order | 5.4 | A provider's composed variable, in either order |
| A second composed variable from a provider | 5.4 | A second composed variable from a provider |
| formats over a provider's variable that is not composed | 5.4 | formats over a provider's variable that is not composed |
| **A notice kind's text is a plain format with the notice's own values** | 2.5 | `tests/format.test.ts` |
| A configured format | 2.19 | tests/configuration.test.ts: a notice cell takes a configured format for its kind, in the document's words |
| A value keeps pi's formatting | 2.19 | tests/instrument.test.ts: a configured kind's format renders the user's words around the declared values |
| A value with no word in it | 2.19 | tests/instrument.test.ts: the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| An empty kind text silences it | 2.19 | tests/instrument.test.ts: an empty kind text silences that kind |
| A value is not the shared name | 2.19 | tests/format.test.ts: a plain format rejects a modifier, a form, the cell's own variable and the bar |
| A backslash before a letter in a kind's text | 2.19 | tests/format.test.ts: a plain format takes the same escape as a cell's format |
| A bar in a kind's text | 2.13 | A bar in a kind's text |
| **`$notice` is shown only by the notice instrument** | 5.7 | `tests/configuration.test.ts` and `tests/registration.test.ts` |
| Another instrument naming the notice | 5.7 | tests/configuration.test.ts: Another instrument naming the notice |
| A threshold's own format naming the notice | 5.7 | tests/configuration.test.ts: A threshold's own format naming the notice |
| A provided instrument's format naming the notice | 5.7 | tests/configuration.test.ts: A provided instrument's format naming the notice |
| A provider's default format naming the notice | 5.7 | tests/registration.test.ts: A provider's default format naming the notice |
| The notice instrument's own formats | 5.7 | tests/configuration.test.ts: The notice instrument's own formats |
| **The model instrument** | 2.19 | `tests/instrument.test.ts` |
| The model changes | base | base: tests/jefferson.test.ts: a model selection push changes the line and requests one repaint |
| A session is restored | base | base: tests/jefferson.test.ts: a ${reason} session renders the model and thinking level it was seeded with |
| A model the host has not supplied | base | base: tests/configuration.test.ts: a shipped default label does not render over an unknown datum |
| A format that names one datum | base | base: an unknown model datum blanks the declaration only when its format names it |
| **The thinking instrument** | 2.19 | `tests/instrument.test.ts` |
| The default thinking cell | base | base: tests/configuration.test.ts: with a level and nothing configured, the thinking cell renders its default label and capitalized level |
| The thinking level changes | base | base: model and thinking default formats render their declared text |
| A configured label | base | base: tests/configuration.test.ts: a configured label replaces the default label |
| A session is restored | base | base: tests/jefferson.test.ts: the thinking cell follows the host through the label path |
| A level the host has not supplied | base | base: tests/configuration.test.ts: an unknown datum the format names suppresses the whole cell, label included |
| **The path instrument** | 2.19 | `tests/instrument.test.ts` |
| The session's directory | base | base: tests/configuration.test.ts: each of the five shipped default labels renders in front of its default format |
| The base form is the bare form | base | base: path's base form is the basename a bare $path renders |
| The absolute form | base | base: path's absolute form is the whole directory |
| The relative form under the home directory | base | base: path's relative form is pi's rule: ~ at home, ~/ below it, the path outside it |
| The relative form at the home directory | base | base: path's relative form is pi's rule: ~ at home, ~/ below it, the path outside it |
| The relative form outside the home directory | base | base: path's relative form is pi's rule: ~ at home, ~/ below it, the path outside it |
| A home directory with a trailing separator | base | base: path's relative form holds for a trailing separator on home and for a sibling that only shares its prefix |
| A directory that only shares the home directory's prefix | base | base: path's relative form holds for a trailing separator on home and for a sibling that only shares its prefix |
| A home directory the store does not know | base | base: an unknown home directory renders the absolute directory, and the cell is not empty |
| A directory the host has not supplied | base | base: an unknown working directory renders nothing in every form |
| **The context instrument** | 2.19 | `tests/instrument.test.ts` |
| A session with a known estimate | base | base: context distinguishes known estimates, null estimates, absent usage and real zero |
| An estimate the host has not made yet | base | base: context distinguishes known estimates, null estimates, absent usage and real zero |
| No usage the host can report | base | base: context distinguishes known estimates, null estimates, absent usage and real zero |
| A bar alone with no usage | base | base: a $bar-only context renders nothing with no usage, and an unfilled track for a null estimate |
| The bar's number beside the text | 2.10 | tests/configuration.test.ts: The bar's number beside the text |
| **The tokens instrument** | 2.19 | `tests/instrument.test.ts` |
| A session's totals | base | base: tests/configuration.test.ts: each of the five shipped default labels renders in front of its default format |
| What `$totalTokens` adds | base | base: token variables use the four totals fields and cost uses the same totals |
| The categories the host counts | base | base: tests/session-data-store.test.ts: totals scan the whole getEntries array across all four host categories, never totalTokens |
| A fresh session | base | base: tests/jefferson.test.ts: a dispatched turn boundary repaints only changed totals and its scan is reused by the footer |
| A retired name | 2.1 | tests/configuration.test.ts: A retired name (tokens) |
| **The cost instrument** | 2.19 | `tests/instrument.test.ts` |
| A session with cost | base | base: tests/configuration.test.ts: each of the five shipped default labels renders in front of its default format |
| A fresh session | base | base: tests/jefferson.test.ts: a dispatched turn boundary repaints only changed totals and its scan is reused by the footer |
| Cost and tokens in one render | base | base: a footer's bound cost and tokens read one identical totals object from one store scan |
| **The branch instrument** | 2.19 | `tests/instrument.test.ts` |
| A named branch | base | base: tests/configuration.test.ts: the branch cell renders its default label, and nothing at all outside a repository |
| A detached HEAD | base | base: branch reads only the branch, and renders the text the host reported |
| Not a repository | base | base: tests/configuration.test.ts: the branch cell renders its default label, and nothing at all outside a repository |
| **The status instrument** | 2.19 | `tests/instrument.test.ts` |
| Several statuses | base | base: tests/configuration.test.ts: the status cell renders its default label over the statuses, and nothing over none |
| A status with a newline | base | base: status orders by key, collapses whitespace, drops what is left empty and joins by one space |
| No statuses | base | base: tests/configuration.test.ts: the status cell renders its default label over the statuses, and nothing over none |
| A status that collapses to nothing | base | base: tests/configuration.test.ts: the status cell renders its default label over the statuses, and nothing over none |
| **The session instrument** | 2.19 | `tests/configuration.test.ts` |
| A named session | base | base: tests/configuration.test.ts: the session cell renders its default label, and nothing at all for an unnamed session |
| An unnamed session | base | base: tests/configuration.test.ts: the session cell renders its default label, and nothing at all for an unnamed session |
| A cleared name | base | base: tests/configuration.test.ts: the session cell renders its default label, and nothing at all for an unnamed session |
| A retired name | 2.1 | tests/configuration.test.ts: A retired name (session) |
| **The notice instrument** | 2.2 | `tests/instrument.test.ts` |
| The default notice cell | base | base: the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| No notice to show | base | base: the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| The same text at any width | base | base: the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| A cell narrower than the notice | base | base: tests/row-renderer.test.ts: an instrument resolving text wider than its cell is clipped and stays one line |
| A notice beside a fill cell | base | base: tests/row-renderer.test.ts: a fill cell gives up the notice's columns and takes them back when its instant passes |
| **An instrument is declared once, and every reader reads that declaration** | 2.1 | `tests/instrument.test.ts` |
| Adding an instrument | 2.2 | tests/instrument.test.ts: the eleven shipped declarations own their names, defaults and foundational options |
| A name carried in two places | 2.1 | tests/jefferson.test.ts: each shipped default format and default label is spelled once, under components/instruments/ |
| **An instrument's format is plain text and variables** | 2.5 | `tests/format.test.ts` |
| Literal text among variables | base | base: whitespace inside a format is kept and the trim stops at a variable or at the bar |
| A number the format does not format | base | base: tests/instrument.test.ts: percent and cost variables arrive already formatted without a subscription annotation |
| A literal dollar sign | base | base: an escaped dollar is literal text, not a variable |
| Brackets are text | base | base: brackets and parentheses are literal text rather than groups |
| Markdown is text | base | base: Markdown characters in formats and values remain literal |
| A variable the instrument does not declare | 2.5 | an unknown variable rejects naming the instrument and variable |
| A pipe no name follows | base | base: a pipe no name follows is literal text |
| A literal pipe beside a name | base | base: an escaped pipe is a literal pipe and starts no modifier |
| A backslash before a letter | base | base: a backslash ends a name run, so the name is the value and the escaped character is literal |
| A backslash before any other character | base | base: a backslash yields any character, a space included |
| A backslash with nothing after it | base | base: the special characters keep the escape ADR 0003 gave them, and a trailing backslash stays itself |
| Space at the front or back of a format | base | base: a format with whitespace at either edge renders as if it had none |
| Control characters at the edge of a format | base | base: a format with whitespace at either edge renders as if it had none |
| Space inside a format | base | base: whitespace inside a format is kept and the trim stops at a variable or at the bar |
| **A variable can declare forms** | 2.2 | `tests/format.test.ts` |
| A form with another modifier after it | base | base: tests/instrument.test.ts: a form with another modifier after it renders the form's text under that modifier |
| A form after literal text | base | base: a form after literal text rejects naming the instrument and the name |
| A form on a variable that does not declare it | base | base: a form on a variable that does not declare it rejects naming that variable |
| A form after another modifier | base | base: a form after another modifier rejects naming the instrument and the form |
| A form after a colour | base | base: a form after a colour is refused, naming the form |
| Two forms on one variable | base | base: two forms on one variable reject on the second |
| An extension's variable in another instrument | 2.10 | tests/configuration.test.ts: An extension's variable in another instrument |
| **A modifier follows a variable or literal text** | 2.5 | `tests/format.test.ts` |
| A modifier on a variable | base | base: each style modifier styles the value through one theme.style call |
| A modifier on literal text | base | base: a modifier on literal text takes the non-whitespace run before it |
| A chain on literal text | base | base: a chain on literal text extends the same run |
| Chained modifiers | base | base: a chain extends the same segment rather than starting a new one |
| A modifier on a value the store does not know | base | base: a modifier cannot resurrect an unknown value |
| A dot after a modifier | 2.5 | A dot after a modifier |
| A name carried in two places | 2.1 | tests/jefferson.test.ts: every modifier name is spelled once, in format.ts's table |
| A modifier with nothing before it | base | base: a modifier with nothing before it rejects naming the instrument and the modifier |
| A modifier on the width-taking variable | 2.13 | A modifier on a bar |
| **An unknown modifier rejects the document when it is read** | 6.1 | `tests/format.test.ts` |
| A modifier the extension does not implement | base | base: a name neither a modifier nor a colour rejects, naming the theme and the name |
| Nothing renders before the rejection | base | base: tests/configuration.test.ts: the document surfaces the unknown-name guard's full message |
| **A foreground colour of the theme is a modifier** | 2.5 | `tests/format.test.ts` |
| A colour on a variable | base | base: a colour on a variable draws that value in the theme's colour and nothing else changes |
| A colour on literal text | base | base: a colour on literal text takes the non-whitespace run before it |
| A colour after a form | base | base: a colour after a form draws the form in the theme's colour |
| A form named like a colour | base | base: a form named like a colour wins directly after its variable |
| That name after another modifier | base | base: that name after another modifier is the colour, not the form |
| A colour and an attribute on one piece | base | base: a colour and an attribute on one piece render alike in either order |
| A background colour | base | base: a background colour's name is refused, naming it, because only a foreground colour is a modifier |
| A name the theme does not have | base | base: a misspelt colour is refused, naming the misspelling |
| A provided instrument's format names a colour the theme does not have | 4.5 | tests/configuration.test.ts: A provided instrument's format names a colour the theme does not have |
| dim is the attribute | base | base: dim keeps its meaning where the theme carries a dim colour too |
| **The colour a format names is the strongest colour** | 2.2 | `tests/format.test.ts` |
| Two colours on one piece | base | base: two colours on one piece apply in the order written, so the later wins |
| A colour over the style | base | base: a colour beats the style's foreground while literal text keeps it |
| A label keeps the style | base | base: tests/instrument.test.ts: a label keeps the style while the value takes the format's colour |
| A colour function the format covers | 2.19 | tests/registration.test.ts: A colour function the format covers is never asked, so its throw warns nothing |
| **$bar takes the width the rest of the format leaves** | 2.15 | `tests/format.test.ts` |
| A bar in a cell with room | 2.15 | bar takes the fourteen columns left by six columns of prose |
| A bar with no room | base | base: a bar with no room contributes no track or escapes and leaves prose for the cell to clip |
| A bar among prose | base | base: bar placement styles each prose segment so trailing prose keeps its configured style |
| Two width-taking variables | 2.15 | Two width-taking variables |
| The pressure a bar shows | base | base: bar-only formats fill their cell with clamped and floored pressure |
| A bar with no estimate to show | base | base: a null estimate draws an entirely dim track beside the unknown estimate |
| No new dependency | base | base: tests/jefferson.test.ts: A60 a visual and the threshold reader import nothing of this package |
| **Only a variable the format names can blank an instrument** | 2.10 | `tests/configuration.test.ts` |
| A variable the format leaves out | base | base: tests/registration.test.ts: A6 a variable the active format does not name never blanks the instrument |
| A named variable that is unknown | base | base: an unknown datum the format names suppresses the whole cell, label included |
| A format that names no variable | base | base: an unknown datum the format names leaves no label and no lone gap, and a format naming none leaves the label alone |
| A composed variable the format leaves out | base | base: tests/registration.test.ts: A6 a composed instrument whose format does not name its composed variable renders while select has no answer |
| A named bar with no usage | base | base: tests/instrument.test.ts: a $bar-only context renders nothing with no usage, and an unfilled track for a null estimate |
| A known variable that carries no number | 2.13 | A bar of a value that is no number |
| **A threshold compares the bar's own reading** | 2.16 | `tests/thresholds.test.ts` |
| An unknown percentage | 2.16 | A17 an unknown reading counts as 0, and the top level stays in force otherwise |
| A reading between two printed values | base | base: tests/configuration.test.ts: A51 a reading between two printed values is compared, not the text it prints |
| A negative reading | 2.16 | A18 a negative reading draws as 0, so the state at 0 is in force |
| A count of zero with nothing to fill | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| A state at 0 that drops the bar | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| A state at 0 that names the bar | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| **The default thresholds are 70 and 90** | 2.19 | `tests/format.test.ts` |
| Exactly 70 | 2.19 | tests/format.test.ts: the default thresholds replace only the foreground, from seventy and from ninety |
| Exactly 90 | 2.19 | tests/format.test.ts: the default thresholds replace only the foreground, from seventy and from ninety |
| Below the first default | 2.19 | tests/format.test.ts: the default thresholds replace only the foreground, from seventy and from ninety |
| A default colours the fill and no text | 2.19 | tests/configuration.test.ts: A25 the default fill colours the bar at exactly seventy and ninety, and never the text |
| A default over a top-level fill colour | 2.19 | tests/configuration.test.ts: A26 a top-level fill colours the bar, and a default replaces only the key it names |
| A default keeps another fill key | 2.19 | tests/configuration.test.ts: A26 a top-level fill colours the bar, and a default replaces only the key it names |
| A default reaches a provider's bar that did not opt in | 2.19 | tests/registration.test.ts: A53 a provided bar nobody opted in for still gets the defaults |
| A default fills a provider's bar with no list written | 2.19 | tests/registration.test.ts: A45 a bar is never read where no state can change what renders, and the defaults reach one that is |
| **A threshold's format decides whether the instrument fills** | 2.19 | `tests/instrument.test.ts` |
| A declared fill | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| A format without a bar does not fill | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| A declared fill outlasts the state | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| A threshold that shows the bar | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| A threshold that hides the bar | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| The state at two widths | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| One reading a sample | 2.19 | A48 a threshold's format decides whether the instrument fills, at any width |
| **The bar is read only when its reading can change what renders** | 2.16 | `tests/configuration.test.ts` |
| A bar never read for a format without one | 2.16 | tests/instrument.test.ts: A55 the bar is never read when no state can change what the format renders |
| A threshold changes a key other than fill | 2.16 | tests/instrument.test.ts: A55 the bar is never read when no state can change what the format renders |
| A format that draws the bar | 2.16 | tests/configuration.test.ts: A23 a threshold's format and fill are in force at its percentage, and the top level's below it |
| A format that leaves the bar out | 5.1, 5.3 | tests/configuration.test.ts: A format that leaves the bar out |
| A list that changes only the fill | 5.1, 5.3 | tests/configuration.test.ts: A list that changes only the fill |
| **A registration naming an option Jefferson cannot honour is refused** | 4.3 | `tests/registration.test.ts` |
| An option outside the accepted set | 4.3 | An option outside the accepted set |
| An option named without a bar | 2.17 | A40 a registration naming an option without a bar is accepted |
| **A provided instrument takes only the options Jefferson implements** | 5.1 | `tests/configuration.test.ts` |
| An option a provided instrument does not take | base | base: tests/registration.test.ts: A46 a threshold takes only the keys its declaration lists, and a refused key names itself |
| A provided instrument's formats | 5.4 | A provided instrument's formats |
| A provided instrument's thresholds | base | base: tests/registration.test.ts: A37 a provided instrument's threshold fill colours its bar from that percentage |
| A provider that names thresholds alone | base | base: tests/registration.test.ts: A38 a provider that names thresholds alone applies a label and no default colour |
| A provider that names fill alone | base | base: tests/registration.test.ts: A39 a provider that names fill alone takes it below the defaults |
| A provider that names neither | base | base: tests/registration.test.ts: A46 a threshold takes only the keys its declaration lists, and a refused key names itself |
| A provided instrument without a bar | 5.1, 5.3 | A provided instrument without a bar |
| **Each honoured state is bound as an instrument is** | 2.19 | `tests/configuration.test.ts` |
| A threshold's state binds its own format | 2.19 | tests/configuration.test.ts: A23 a threshold's format and fill are in force at its percentage, and the top level's below it |
| A threshold's state binds its own formats | 2.19 | tests/configuration.test.ts: A28 a label a threshold leaves out renders, and a second threshold inherits nothing |
| A threshold that drops the label | 2.19 | tests/configuration.test.ts: A28 a label a threshold leaves out renders, and a second threshold inherits nothing |
| A threshold that adds a bar after a label | 2.19 | tests/instrument.test.ts: A56 a bound state carries its own label, format, composed choice and kind formats |
| A threshold whose format drops the composed variable | 2.19 | tests/instrument.test.ts: A56 a bound state carries its own label, format, composed choice and kind formats |
| **The string modifiers are capitalize, upper and lower** | 6.1 | `tests/format.test.ts` |
| Capitalizing a value | base | base: capitalize upper-cases the first letter and leaves the rest |
| Capitalizing a value whose first letter is already uppercase | base | base: capitalize upper-cases the first letter and leaves the rest |
| Upper and lower | base | base: upper and lower change the whole value without re-tokenizing it |
| A mutation that changes the value's width | base | base: a mutation runs before the bar measures the columns left over |
| A value the format does not mutate | base | base: a value the format does not mutate renders character for character |
| No mutation written here | 2.1 | tests/jefferson.test.ts: every string mutation a modifier performs is a call into the declared dependency |
| The dependency pi installs | 2.1 | tests/jefferson.test.ts: the declared runtime dependency is the one the string mutations come from |
| **An instrument's label is placed in front of its format** | 2.19 | `tests/configuration.test.ts` |
| A label with no trailing whitespace gets a gap | base | base: a label with no trailing whitespace gets a one-column gap before its content |
| A label in front of a configured format | base | base: a configured label is placed in front of a configured format and a default format |
| Every instrument that has a label gets the gap | base | base: every instrument that has a label gets the gap |
| A label that ends in a space gets one gap | base | base: a label that ends in whitespace or in a control character gets one gap, never two |
| The default thinking label keeps its text | base | base: with a level and nothing configured, the thinking cell renders its default label and capitalized level |
| A label that ends in a control character | base | base: a label that ends in whitespace or in a control character gets one gap, never two |
| An empty label replaces the default label | base | base: a configured label replaces the default label |
| A whitespace-only label replaces the default label | base | base: a label that is empty after the trim shows no label and no gap |
| A label in front of the default format | base | base: a configured label replaces a shipped default and keeps the one gap |
| An unknown datum suppresses the label | base | base: an unknown datum the format names suppresses the whole cell, label included |
| An empty format leaves the label alone | base | base: an empty format on a shipped instrument leaves its default label alone |
| A whitespace-only format counts as empty | base | base: a whitespace-only format counts as empty and leaves the label alone |
| A dollar sign in a label | base | base: a label is literal text, never a variable and never parsed |
| Control characters in a label | base | base: a label's control characters each become one space so the label stays on one line |
| The label takes the instrument's style | base | base: the label takes the instrument's configured style |
| The gap takes the label's style | base | base: the gap takes the label's style, so the background runs unbroken across it |
| The label takes width from a bar | base | base: the label's width reduces what the bar has left |
| A narrow cell clips the gap with the rest | base | base: a cell narrower than the label, the gap and the content clips them together |
| The label is not a variable | base | base: a label is literal text, never a variable and never parsed |
| A label that is not a string | base | base: a label that is not a string rejects the document naming the instrument and the option |
| **A width-taking bar stays accounted for in a row's geometry** | 2.15 | `tests/jefferson.test.ts` |
| A bar in a row with other cells | base | base: tests/jefferson.test.ts: a bar takes only what its own cell leaves, and draws nothing with no room |
| A bar with no room | base | base: tests/format.test.ts: a bar with no room contributes no track or escapes and leaves prose for the cell to clip |
| **A cell takes the width its content needs** | 6.1 | `tests/row-renderer.test.ts` |
| The default gives each cell what its content needs | base | base: a content cell takes the width its text needs |
| Joel's second row keeps its thirds | base | base: blank and bar cells fill and share the rest, differing by at most one |
| A blank cell and a bar cell fill | base | base: blank and bar cells fill and share the rest, differing by at most one |
| An empty cell takes no column | base | base: an empty cell takes no column and does not change where any text sits |
| A row whose cells all render nothing | base | base: an empty cell takes no column and does not change where any text sits |
| No joint beside an absorbing cell | base | base: no joint where room already exists beside an absorbing cell |
| No joint beside a fill cell | base | base: no joint beside a fill cell, and none for an empty cell |
| A joint beside an absorbing cell at the margin | base | base: the joints collapse together, and path abuts model at the margin |
| The joints collapse together | base | base: the joints collapse together, and path abuts model at the margin |
| The joint collapses before content does | base | base: the joint gives way before content: both right-aligned |
| The terminal is resized | base | base: cell widths are recomputed when the width changes |
| Composition and allocation are the host's | base | base: every column is allocated, at any width, with the composition the host's |

### instrument-registration

| Scenario | Task | Test |
|---|---|---|
| **The boundary follows the variable** | 4.4 | `tests/registration.test.ts` |
| Another instrument naming a provider's variable | 4.4 | Another instrument naming a provider's variable |
| A then getter that throws in a shipped instrument | 4.4 | A then getter that throws in a shipped instrument |
| Two instruments and one escaping variable | 4.4 | Two instruments and one escaping variable |
| **A provider variable's fault is reported for the variable** | 2.9 | `tests/registration.test.ts` |
| Two instruments and one throwing variable | 2.9 | Two instruments and one throwing variable |
| Two instruments and one throwing select | 2.9 | Two instruments and one throwing select |
| **A registration carries one declaration per instrument** | | `tests/registration.test.ts` |
| A format naming a registered variable | 2.9 | S9a A format naming a registered variable |
| A change made after registering | 2.7 | S9d A change made after registering |
| A provided bar, form, colour and composed format | 2.9 | A provided bar, form, colour and composed format |
| A declaration that carries variables | 2.4 | S9b A declaration that carries variables |
| A second registration that carries variables | 2.7 | S9c A second registration that carries variables |
| Variables after a first registration without them | 2.7 | Variables after a first registration without them |
| Variables in a new session | 2.7 | Variables in a new session |
| A variable with both text and composed | 4.3 | A variable with both text and composed |
| A composed variable with forms or a number | 4.3 | A composed variable with forms or a number |
| A later registration without variables | 2.19 | A2 a second registration adds a field and an instrument |
| A variable name a format cannot spell | 4.3 | A variable name a format cannot spell |
| A form name a format cannot spell | 4.3 | A form name a format cannot spell |
| A provided declaration's members | 2.9 | A provided declaration's members |
| A composed kind text that does not parse | 4.3 | A composed kind text that does not parse |
| A member Jefferson cannot use | 4.3 | A member Jefferson cannot use |
| An option Jefferson does not implement | 2.19 | A2 every registration refusal part is exact |
| formats without a composed variable | 2.4 | formats without a composed variable |
| A default format that writes its own variable bare | 2.9 | A default format that writes its own variable bare |
| A default format naming another extension's variable | 4.3 | A default format naming another extension's variable |
| **A registration declares the fields Jefferson keeps** | 2.19 | `tests/registration.test.ts` |
| A boolean field | 2.19 | A9 a boolean field reads false as reported, and unknown before the report |
| One field with two types | 2.19 | A2 a different-type redeclaration is refused and the first stays intact |
| Two providers, one field name | 2.19 | A1 two providers' fields of one name are separate |
| A field's value is not a variable's text | 2.9 | A field's value is not a variable's text |
| One field, two variables | 2.9 | One field, two variables |
| **A provided instrument's name is namespaced to its extension** | | `tests/registration.test.ts` |
| A provided name in a row | base | base: A1 a provided name in a row renders after registration |
| A name of any shape | 2.19 | A8 a provider's name may be anything outside jefferson. |
| An extension name a format cannot spell | 4.3 | An extension name a format cannot spell |
| A name under Jefferson's | base | base: A2 a jefferson claim that is not the kept payload is refused |
| A name that only looks like Jefferson's | base | base: A8 isProvidedName treats jeffersonfan.stats as provided |
| A later set of names | base | base: A2 a registration under jefferson. is refused, whatever follows the prefix |
| A provider's type check | 2.3 | the CI pack step's reserved-fixture check, `pnpm exec tsc -p "$tmp/provider/tsconfig.reserved.json"`, which requires `error TS2344: … a name under jefferson. belongs to Jefferson` |
| An unspellable name in a provider's type check | 2.3 | `tests/fixtures/sample-provider/spelling.mts`, whose two `@ts-expect-error` directives are the red and whose third name compiles |
| **Provider code costs one entry and no more** | | `tests/registration.test.ts` |
| A resolver that throws | 2.9 | A6 a resolver that throws costs only its own entry |
| A resolver that returns a promise | 2.9 | A6 a resolver that returns a rejected promise costs only its own entry |
| A resolver that returns a number | 2.9 | A6 a resolver that returns a number loses only its own text |
| A resolver that returns nothing | 2.9 | A6 a resolver that returns undefined reports no fault |
| A bar that returns text | 2.19 | A6 every provided member fault part is exact |
| A numeric reading that throws under a drawn bar | 2.19 | A6 every provided member fault part is exact |
| A numeric reading that throws under a state without the bar | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| A numeric reading that returns null | 2.16 | A numeric reading that returns null |
| A colour the theme does not have | 2.9 | A6 a provided colour the theme does not have falls back to the cell's style |
| A bar below zero | base | base: A6 a provided bar below zero draws an unfilled track |
| **A faulting bar is unknown, and blanks only a drawn bar** | 2.16 | `tests/registration.test.ts` |
| A throwing bar under a drawn bar | 2.19 | A6 every provided member fault part is exact |
| A throwing bar counts as 0 | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| A returned non-number | 2.19 | A6 every provided member fault part is exact |
| A bar that faults where no bar is drawn | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| **A provider's fault is reported once per session** | 2.9 | `tests/registration.test.ts` |
| A resolver that always throws | 2.9 | A6 a resolver that throws on every render warns once |
| A fault found before startup completes | base | base: A2 a registration under jefferson. is refused, whatever follows the prefix |
| **A state is chosen inside a provided instrument's boundary** | 4.4 | `tests/registration.test.ts` |
| A throw that escapes while the state is chosen | 4.4 | A57 a throw that escapes while the state is chosen costs one entry |
| **Jefferson reads both messages tolerantly** | | `tests/registration.test.ts` |
| A key this Jefferson does not know | base | base: A1 a registration with an unknown key still registers |
| A message missing what it must carry | 2.19 | A2 every registration refusal part is exact |
| A retired member | 2.4 | A retired member |
| A retired member in a later registration | 2.4 | A retired member in a later registration |
| A registration in the old shape | 2.4 | A registration in the old shape |
| **A provider's default format is checked against the theme** | | `tests/registration.test.ts` |
| A default format naming a colour | 2.9 | C1 a provided default format naming a colour registers and renders it, in both orders |
| A default format naming a name the theme does not have | 2.9 | C2 a default format naming a name the theme lacks is refused whole, alike in both orders |
| A default format that is not a format | 2.9 | A default format that is not a format |
| A default format naming its own variable bare | 2.9 | A default format that writes its own variable bare |

### extension-source-layout

| Scenario | Task | Test |
|---|---|---|
| **The bar has its own file** | | `tests/jefferson.test.ts` |
| Looking for the bar | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| The bar renders as before | 2.14 | tests/format.test.ts: A21 the drawing applies the fill it is handed unchanged, and chooses no colour |
| A user places the bar | base | base: configured formats, styles and a width-taking bar render end to end |
| Looking for the timed visual | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| A visual's imports | base | base: tests/jefferson.test.ts: A60 a visual and the threshold reader import nothing of this package |
| **Each shipped instrument has its own source file** | | `tests/jefferson.test.ts` |
| Looking for an instrument | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| Resolving every shipped instrument | base | base: tests/instrument.test.ts: A8 the shipped names are the set the extension shipped |
| Adding an instrument | 2.2 | tests/instrument.test.ts: the eleven shipped declarations own their names, defaults and foundational options |
| **The source tree has the ruled homes** | 2.1 | `tests/jefferson.test.ts` |
| Looking for the format language or the shipped table | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| Looking for the row | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| The old directory | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| **Imports between the homes run one way** | 2.1 | `tests/jefferson.test.ts` |
| An instrument file imports | 2.1 | every instrument, row and variable file imports only what its home allows |
| A row file imports | 2.1 | every instrument, row and variable file imports only what its home allows |
| Who names the instruments | 2.1 | only shipped.ts imports an instrument's file |
| **A grouping directory this change adds has a stated rule** | | `tests/jefferson.test.ts` |
| A new grouping directory | 2.1 | every instrument, row and variable file imports only what its home allows |
| A file in a new grouping directory | 2.1 | every instrument, row and variable file imports only what its home allows |

## 2. The set's names, the language, the bar

The largest group: the set's files, the declarations that stop holding variables, the language that
resolves through a lookup, the registry and read that supply it, and the bar's grammar and its one
number. Its tests are the document's own, so they go red at the base and green here. The provider's
faults, the key policy and D20 keep their own groups and are staged out of this one.

2.2–2.20 are one span. The declarations, the parse, the registry, the listener, the binding, the
read and the export pin change shape together, so `pnpm typecheck` and the whole suite are green
only from 2.20. Each task's Verify runs its own cases by title
(`node --test --test-name-pattern '<title>' <file>`). A case that needs a later task's code names the
task it passes at.

- [x] 2.1 **The document's failing tests for the set's names.** Write the failing tests in `tests/configuration.test.ts`: **S1a** (`$level` is rejected with `format names a variable Jefferson does not provide: "$level"`; its red is the base's `names a variable it does not declare`), **S1b** (`$contextPercent $contextWindow` renders `43.2% 200k`; its red is the base rejecting `$contextPercent`), the source-inspection test 'An instrument's own variables' that no shipped declaration carries a variable, and the extension-source-layout import test beside A60 in `tests/jefferson.test.ts`, titled 'every instrument, row and variable file imports only what its home allows': it reads every file under `components/instruments/` other than `instrument.ts` (the declaration model) and `instrument-binding.ts` (the seam); `components/instruments/model.ts`, the model instrument's file, is in the set — that set is what the delta calls an instrument's file, and the 'A row file imports' assertion uses the same set — and also reads every file under `components/row/` and every file under `components/variables/`, and asserts their relative specifiers stay within what 'An instrument file imports', 'A row file imports', 'A file in a new grouping directory' and 'A new grouping directory' allow, and that `components/variables/` holds at least 11 files as A60 guards its own count. Beside it, write 'only shipped.ts imports an instrument's file'. It reads every `.ts` file under `extensions/jefferson/` with a recursive `readdirSync`, and resolves each relative specifier against its file's directory; it asserts that the files whose specifiers resolve into the instrument-file set the import test reads are exactly `["shipped.ts"]`; it is red at the base, because `context.ts` and `tokens.ts` import `./compact-count.ts`, and green at 2.2; and an import of `./components/instruments/path.ts` added to `configuration.ts` turns it red again (both measured). Write two source-inspection pins beside A60, each green at the base and each going red on a second copy of what it counts (measured): 'each shipped default format and default label is spelled once, under components/instruments/', which loads `SHIPPED` with `await import("../extensions/jefferson/shipped.ts")` inside its body, reads every `.ts` file under `extensions/jefferson/` with a recursive `readdirSync`, and asserts that each declaration's `defaultFormat`, and its `defaultLabel` when one is defined, appears as a `JSON.stringify` literal or a single-quoted literal in exactly one file, and that the file is under `components/instruments/` — `blank`'s is `DEFAULT_CELL_TEXT`, spelled once in `instrument.ts` — it reads `SHIPPED`, so it joins the `shipped.ts` Exports row's readers and moves to `SHIPPED.instruments` in 2.8; and 'every modifier name is spelled once, in format.ts's table', where each of `bold`, `dim`, `italic`, `underline`, `inverse`, `strikethrough`, `capitalize`, `upper` and `lower`, quoted, appears only in `format.ts`. Write two more source-inspection pins beside A60, each green at the base and each going red on a mutation (measured): 'every string mutation a modifier performs is a call into the declared dependency', where each of `capitalize`, `upper` and `lower` in `format.ts`'s table has a `mutate` that is a binding `format.ts` imports, no `.ts` file under `extensions/jefferson/`, read recursively, calls `toUpperCase`, `toLowerCase`, `toLocaleUpperCase` or `toLocaleLowerCase`, and a guard asserts more than 20 files are read; and 'the declared runtime dependency is the one the string mutations come from', where the sorted keys of `package.json`'s `dependencies` equal the sorted first path segments of the specifiers those three functions are imported from. Add the three cases the retired names need, each asserting D13's unknown-name sentence for a document the base accepts: 'A retired name (tokens)' for `↑$input ↓$output`, 'A retired name (session)' for `$name`, and 'A name an instrument used to own' for `session` with `$name` and `tokens` with `$input`. Add the case with no proof today, 'A notice kind's own values stay local'. 'A name with two meanings' is a pin that is green at the base and passes again at 2.10, because the `cost` format and the notice's kind texts both take `$cost`. Add 'The extension registered before the read', the case readiness/RDY-4 needs: with `taiknr` registered through the helper registry with the one variable `saved`, a document configuring `thinking` with `$thinking $taiknr.nosuch` and placing `thinking` and `path` is accepted, and the row placing `path` renders `Path: pi-jefferson`; 4.5 adds the refusal's assertions to this same test. Boundary cases: a name in a registered extension's namespace, a name in an unregistered one, a bare name, and a name whose second level is a number. Verify: red at the base's absent `variables` member. The import test is red through 2.1 for two causes, both cured by 2.2, and 'only shipped.ts imports an instrument's file' for the first of them: `context.ts` and `tokens.ts` import `./compact-count.ts`, and `components/variables/` does not exist, so its at-least-11-files guard fails. It passes at 2.2. The source-inspection pins pass after this task and are green at the base too.
- [x] 2.2 **The variable model, the set's ten datum groups, and the declarations' side of the move.** Create `components/variables/variable.ts` and the ten datum files, and move `compact-count.ts` there from `components/instruments/`; update `tests/notice.test.ts`'s `compactCount` import. Its imports follow extension-source-layout's “A grouping directory this change adds has a stated rule”. The model's three-way answer is `Answer` and its lookup is `VariableLookup` (the Exports and signatures section). In this same task `instrument-contract.ts` gains `ContractVariable` and `ComposedSet`, as types only in D4's shapes, because D3's `InternalVariable` derives from them. Then take the variables off the declarations. Every variable member leaves every shipped declaration file: `variables`, `variableForms`, `variableFg` and `composed`, notice's `variableFg` (`components/instruments/notice.ts:38`) and its composed set included. Each default format is rewritten to the name the delta states: `thinking`'s `$thinking|capitalize`, `context`'s `$contextPercent/$contextWindow` and `session`'s `$sessionName`. `InstrumentDeclaration` (`instrument.ts:30-43`) becomes its own type and no longer derives from `ContractDeclaration`: its members are `name`, `defaultFormat`, `defaultLabel?`, `fills?`, `bar?`, `shownUntil?` and `options`, with `bar` leaving in 2.17 and `shownUntil` staying for part 2. `VariableForm` and `ComposedFormat` (`instrument.ts:25`, `:28`) are deleted, and D3's `InternalVariable` and D4's `ComposedSet` replace them. Rewrite the test that pins the declarations (`tests/instrument.test.ts:84`): `shapes` (`:43-55`) becomes `[name, defaultFormat]` pairs with the new defaults, and `notice` keeps `$notice`; `:88`'s `variables` assertion goes, because 2.1's inspection test is that fact's one home; `:89` asserts the new default; and rename the test 'the eleven shipped declarations own their names, variables, defaults and foundational options' to 'the eleven shipped declarations own their names, defaults and foundational options' (`tests/instrument.test.ts:84-109`). Its red is 2.1's inspection test and the `shapes` test. Rename the test 'a variable's forms are its named resolvers, and a bare $name hands out its variables entry' to 'a variable's forms are its named resolvers, and its base form is the text a bare $path renders' (`tests/instrument.test.ts:236-246`), because it reads two members this task deletes. The renamed test loads `pathVariables` with `await import("../extensions/jefferson/components/variables/path.ts")` and asserts that `Object.keys(pathVariables.path.forms).sort()` is `["absolute", "base", "relative"]` and that `pathVariables.path.forms.base === pathVariables.path.text`; its red is that the module does not exist at the base. Boundary cases: a name's spelling in an extension's namespace, a bare name, and a name whose second level is a number. Verify: 2.1's source-inspection test, 2.1's import test, 'only shipped.ts imports an instrument's file', the `shapes` test and the rewritten forms test all pass.
- [x] 2.3 **The published contract's shapes.** Write the failing test first: `tests/fixtures/sample-provider/spelling.mts` and its `include` entry, with two `@ts-expect-error` directives on names that are not spellable. At the base both directives are unused, which gives TS2578 twice — the red. Then write the new contract in `instrument-contract.ts`: `VariableDeclaration`, D4's `ProvidedDeclaration`, `NameCharacter`, `Spellable`, `SpelledExtension` and D4's `Registration`, and delete `ContractDeclaration` and the contract's `ComposedFormat`, whose importers are `instrument.ts:8`, which 2.2 rewrites, and `registration-listener.ts:16` with `COMPOSED_COPY`'s pin at `:101`, which 2.7 re-pins. `pnpm typecheck` reports that file from 2.3 to 2.7, as the span allows. The directives are then used and the file compiles — the green. Beside `spelling.mts`, migrate `tests/fixtures/sample-provider/provider.mts` and `reserved.mts` to the new contract, renaming `provider.mts`'s extension to `sample_provider`. No test loads either fixture at runtime, so they belong with the contract change. Boundary cases: the three declarations design's Tests bullet names. `Registration<"sample-provider">` and `Registration<"Sample Provider">` each carry a `// @ts-expect-error` on the line directly above `extension:`, and `Registration<"sample_provider">` compiles. Verify: with `tmp=$(mktemp -d)` set first, as `ci.yml:43` does, the five local commands readiness/RDY-14 measured, in this order — `pnpm pack --pack-destination "$tmp"`; `mkdir -p "$tmp/provider/node_modules/pi-jefferson"`; `cp -R tests/fixtures/sample-provider/. "$tmp/provider/"`; `tar -xzf "$tmp"/*.tgz -C "$tmp/provider/node_modules/pi-jefferson" --strip-components=1`; `pnpm exec tsc -p "$tmp/provider/tsconfig.json"`, which exits 0, and `pnpm exec tsc -p "$tmp/provider/tsconfig.reserved.json" > "$tmp/reserved.log" 2>&1`, which exits 1, with `grep -c 'error TS2344: .*a name under jefferson\. belongs to Jefferson' "$tmp/reserved.log"` printing 1. `ci.yml`'s packed-file-list step finds `extensions/jefferson/instrument-contract.ts`.
- [x] 2.4 **The registration's retired members.** Write the failing tests in `tests/registration.test.ts`: each of D15's five members — `variables`, `variableForms`, `variableFg`, `composed`, `bar` — on a declaration is refused with D13's `retired-member` sentence, naming the first member present in D15's order — 'A retired member', their five-member case; a later registration whose declaration carries `bar` is refused the same way while taiknr's first instrument still renders ('A retired member in a later registration'); **S9b**, which is 'A declaration that carries variables' — taiknr's shape, a declaration carrying `variables` beside the bare default format `$savings`, is refused with the `retired-member` sentence, and the sentence names no format; 'A registration in the old shape', written with the scenario's input: two declarations carrying `variables`, the second one also carrying `bar`, and the first one's default format `$contextInTurn $bar`, refused with one `retired-member` warning that names the first declaration and `variables`, and names no format; and a provider that writes `shownUntil` has it ignored, and the registration is accepted, a pin green at the base, because `DECLARATION_COPY` (`registration-listener.ts:103-114`) copies no `shownUntil`. At the base all five are accepted — the red. Then add the private constant of the five names, in D15's order, typed as a literal union; pin the declaration copy table to `keyof ProvidedDeclaration | RetiredMember`, each retired key copied as `true` when present; and refuse at arrival in the slot readiness/RDY-12 gives it: after `name-repeated` and before the default format's type check and its parse. `formats-without-composed` (`instrument-binding.ts:97`, `:211`) retires as `composed` leaves the declaration; `option-without-bar` (`instrument-binding.ts:96`, `:206`) stays until 2.17. Add the case 'formats without a composed variable': taiknr registers `variables: { saved: { text: () => "$4.10" } }` and the declaration `{ name: "savings", defaultFormat: "$taiknr.saved", options: ["formats"] }`. The registration is accepted with no warning, and a row placing `taiknr.savings` renders `$4.10`. Its red: the base refuses this shape with `no-resolvers` (`registration-listener.ts:194-196`). When the same declaration carries its own `variables`, the base refuses it with `formats-without-composed` (`instrument-binding.ts:211`), the refusal this case guards against. Boundary cases: a declaration carrying only `variables`, only `composed`, and only `bar`; a registration carrying two retired members; and a registration carrying one beside a known member. Verify: the five members' cases, S9b and 'A registration in the old shape' pass. The `shownUntil` pin passes at 2.10. 'formats without a composed variable' and 'A retired member in a later registration' pass at 2.10, where a registration-level set first renders.
- [x] 2.5 **The language's name grammar, its lookup, and plain mode's own parse.** Write the failing tests first, by title: 'A full stop after a name' (`on $model.` reads `model` and then the text `.`), 'An escaped dot' (`$model\.x` reads `model` and then the text `.x`), 'Two levels' (`$taiknr.a.b` is refused as a second level), "A name under Jefferson's" (`$jefferson.x`), and 'The name run reads past the dot' (`$taiknr.tokensWithheld|warning` reads the name and then a modifier). Also write plain mode's own case in `tests/format.test.ts`: `parsePlain(["tokens", "cost"], "miss", "$model")` and `parsePlain(["tokens", "cost"], "miss", "$notice")` each throw D13's `formats.miss names a value its composed variable does not carry: "<name>"`, and its red is that `parsePlain` is absent at the base. Plain mode's own cases also hold the two refusals that name the kind rather than the instrument's `format`: `parsePlain(noticeValues, "miss", "cost $ 5")` throws `formats.miss has a bare $; escape a literal dollar as \\$`, and `parsePlain(noticeValues, "miss", "$tokens.a.b")` throws `formats.miss names a variable more than one namespace deep: "$tokens.a.b"`, where a second copy of the `$`-name read names `format`. At the base the lookup is the declaration's, so every namespaced name is unknown — the red. The unknown-name sentence is D13's, in place of `format.ts:84`'s. In this same task the provided path's match and sentence (`configuration.ts:300`, `:303`) follow it, so that path reads `which Jefferson does not provide`. Rewrite 'an unknown variable rejects naming the instrument and variable' (`tests/format.test.ts:65-67`) over `answering({})`: `$nope` throws `format names a variable Jefferson does not provide: "$nope"`. Its red is the base's `it does not declare`. Create `tests/lookup.ts`'s `answering(table)`, the table of answers these cases hand the parse. Then create `parsePlain(values, kind, format)` with the signature the Exports and signatures section gives, move plain mode out of `parseFormat`, and turn every plain-mode call into `parsePlain(<the composed set's value names>, kind, text)`: `instrument-binding.ts:303`, `:371`. The read's two calls (`configuration.ts:225`, `:345`) are 2.10's, where the read finds their set. Then change `parseFormat` to take a `VariableLookup` and read the grammar the statusline requirement 'A variable's name carries at most one namespace' states, and the one name grammar `format.ts` cites (the File Boundary's row). Give `resolveFormat` its options object, `{ preResolved?, bar? }`, in place of today's trailing positionals (the Exports and signatures section). A namespaced name answers known, unknown or pending, and the parse collects all three without refusing any. Only the name grammar's rows are refused at the read: a bare unknown name, `$jefferson.x` and a second level (D12, 'What the read's parse does with a pending name'). Point the parse at D12 for the rule the first `|name` after a namespaced variable follows, and write its four cases in `tests/format.test.ts` over `answering`: with `taiknr.saved` known and declaring no forms, `$taiknr.saved|warning` parses with the colour `warning`; `$taiknr.saved|bogus` throws nothing and leaves the segment `form: "bogus"`; with the namespace pending, `$taiknr.saved|warning` leaves `form: "warning"`; and `$taiknr.saved|bold|bogus` is refused with the modifier table's sentence. Their red is that at the base `parseFormat` takes a declaration and reads `$taiknr` as the name. Write `inspectFormats`' direct test in `tests/format.test.ts`, over formats parsed with `answering`. It returns every name by full name, the bar argument and the composed variable, or `{ refused: "second-bar" | "second-composed", second }`. Its red is that `inspectFormats` is absent at the base. Then add `inspectFormats` to `format.ts` with the signature the Exports section gives. Boundary cases: formats naming no variable, one composed variable named twice, and two distinct composed variables. Write 'A dot after a modifier' in `tests/format.test.ts` through the `rendered` helper: `rendered("model", "$model|dim.v2")` equals `fakeTheme().style("claude-opus-4", { dim: true }) + ".v2"`. It is a pin green at the base (measured), and it guards against the namespaced grammar reading the dot into the modifier's name. It passes again at 2.19, once (h) migrates `rendered`, and this task's Verify says so. The bar's rows are 2.13's. An unknown name in a registered extension's namespace is left to D12's check (task 4.5); until that check refuses the instrument, the resolution reads it as unknown, so it blanks a format that names it (ADR 0020). Boundary cases: the five titled cases above and the four `|name` cases, whose expectations are the four outcomes codebase/CB-7 measured, stated here — `on $model.` reads `model` and then the text `.`; `$taiknr.tokensWithheld|warning` reads the name and then a modifier; `$taiknr.a.b` is refused as a second level; and in `$bar(contextPercent)` the name ends at `)`. Verify: the grammar's five titled cases, the four `|name` cases, plain mode's case and the inspector's cases pass, except the inspector's bar-answer and `second-bar` cases, which pass at 2.13; and 'A dot after a modifier' passes, green at the base and again at 2.19 once (h) migrates `rendered`.
- [x] 2.6 **The registry's one set per extension.** Write the failing tests first: after `accept("taiknr", { saved }, …)` and a later `accept("taiknr", undefined, …)`, `variable("taiknr.saved")` answers `known` with the first set's variable; `variable` answers `unknown` for an absent name in a registered namespace and `pending` for an unregistered namespace; `accept` commits the mark, the set and every declaration before any watch runs (D9), which a watch callback reading `variable(…)` and `instrument(…)` for its own registration proves; `clearProvided` drops each provider's set with its mark and keeps `jefferson`'s; and D9's own-key rule holds at the lookup itself — after `accept("jefferson", { model }, [])` and `accept("taiknr", { saved }, [])`, `variable("constructor")`, `variable("toString")`, `variable("taiknr.constructor")` and `variable("taiknr.__proto__")` answer `unknown`, while `variable("constructor.x")` answers `pending`; and `variable("jefferson.model")` answers `unknown`, because a bare name is the only spelling of Jefferson's own (statusline, 'A variable's name carries at most one namespace'). A registry that splits at the dot and reads `jefferson`'s set answers `known`, which this half guards against; a lookup that indexes a plain object answers `known` for `constructor`, which is how that case is red. At the base `accept` takes no set and `variable` is absent — the red. Then change `Registry` to keep one set per extension, answered by `variable(name)` through `variableKey`, fix `variables ?? {}` only on an extension's first accepted registration this session, keep the held set for a later registration's `undefined`, and keep `hasRegistration` (`registration.ts:34`, `:61`). `accept` never refuses, so `registration.ts:30-31` stays true; `watchExtension` is task 4.5's. Boundary cases: a set for an extension with no instruments, a set for one with two, and a set whose key is a bare name. Verify: its four registry cases and the own-key case pass.
- [x] 2.7 **The listener's tolerance and the arrival's copy.** Write the failing tests first: **S9d**, 'A change made after registering', the design's Tests case beside C5 (`payload.variables.saved.foreground = 5` and `payload.variables.extra`); **S9c**, 'A second registration that carries variables', with D13's `variables-after-first` sentence; 'Variables after a first registration without them'; and 'Variables in a new session'. At the base the listener copies no registration-level `variables` and refuses a registration that carries them for having no resolvers — the red. Then add D15's `VARIABLE_COPY`, and re-pin `COMPOSED_COPY` (`registration-listener.ts:96-101`) to `keyof ComposedSet<unknown>`, moving `:16`'s import from `ComposedFormat` to `ComposedSet`, and refuse `variables-after-first` in the listener's vet, judged by `registry.hasRegistration(extension)` (readiness/RDY2-8). Its cases are written in `tests/registration.test.ts`. Boundary cases: an unknown key beside a known one, and a registration carrying only its set. Verify: its cases pass at 2.10.
- [x] 2.8 **Jefferson's payload.** Write the failing test first: 'A8 startup posts Jefferson's payload, the shared set beside the declarations', in `tests/registration.test.ts` beside `:2115`. It installs `harness({ beforeFactory: events => void events.on("jefferson:registration", payload => void posted.push(payload)) })`, which registers the listener before the factory, and captures exactly one post. It asserts that the post's `extension` is `jefferson`, that `Object.keys(post.variables).sort()` is the seventeen names of the statusline delta's 'Nine of Jefferson's variables carry a number' table, sorted, and that `post.instruments.map(declaration => declaration.name)` is the eleven `jefferson.default.*` names. It also asserts that `Object.keys(post.variables).filter(name => typeof post.variables[name]?.number === "function").sort()` is the nine names that table marks as carrying a number, sorted. A `number` lost from one of the nine, or given to one of the other eight, turns it red. Its red is that the base's post carries no `variables` (measured). Then assemble the set in `shipped.ts`, give `OwnRegistration` its `variables` (`registration-listener.ts:26`), and pass them from the identity branch (`:376-377`) to `accept(extension, variables, declarations)`. `AcceptedRegistration` (`:35`) gains `variables: Readonly<Record<string, InternalVariable>> | undefined` — the set `adaptProvidedVariables` returns, or `undefined` when the registration carries none; both `accept` calls (`:356` for a provider, `:377` for Jefferson's own) pass it, and `accept` keeps or fixes the set as the `registration.ts` Exports row states. Every reader the `shipped.ts` Exports row lists moves to the payload, as that row says. Add `lookupWith()` to `tests/lookup.ts` beside `answering`, now that `SHIPPED.variables` exists: it is the lookup every case that renders a variable reads. Boundary cases: a set whose extension is `jefferson`, and a set whose key is a bare name. Verify: the payload case passes.
- [x] 2.9 **The binding's seam and the provider's fault.** Write the failing tests first, in `tests/registration.test.ts`: **S9a** and 'A format naming a registered variable'; 'A provided bar, form, colour and composed format'; 'Two instruments and one throwing variable', where `thinking` is configured `$thinking $taiknr.saved` and `model` with the format `$taiknr.saved`, `saved` throws on every render, both render nothing, and the ledger holds exactly one `taiknr's variable saved threw`; 'Two instruments and one throwing select', with the sentence `taiknr's variable state's select threw`; a form's fault and a value's fault (`'s form <form>`, `'s value <value>`), each keeping the variable's scope; 'A default format that writes its own variable bare'; and the provider-variable sentences — a text that throws, one that returns a number, one that returns a promise, a colour token the theme lacks, a `number` that returns a string, and a `foreground` that returns a number — each asserting its D13 sentence verbatim by its kind string. Add five more cases. 'A default format that is not a format': taiknr registers `variables: { saved }` and a declaration whose default format is `Spent $taiknr.spent`, and the registration is refused with one warning carrying D13's first `unknown-provider-name` sentence after the vet's prefix, and a second registration's declaration writes `|dim $taiknr.saved` and is refused with one warning carrying, after the vet's prefix, `"taiknr.savings"'s default format has a modifier with nothing before it: "|dim"`, the parse's sentence carried through `unparseable-default-format` (`registration-listener.ts:234-238`), whose red at the base is `no-resolvers` (`registration-listener.ts:194-196`, measured); the first registration's red is that the base reads `$taiknr` as the name and refuses it with 'it does not declare'. C2's `NOT_A_COLOUR` (`tests/registration.test.ts:450`) becomes D13's second `unknown-provider-name` sentence after the vet's prefix, once 2.19 (a) migrates its fixture to `$taiknr.saved|notacolour`. 'A field's value is not a variable's text': a boolean field `deciding`, and a variable `state` whose text is `deciding 3` when the field is `true` and `idle` when it is `false`, so after the report `true` the row renders `deciding 3`. 'One field, two variables': one string field `saved`, two variables reading it, and two instruments, both rendering, each its own text. 'A provided declaration's members': a declaration carrying `defaultLabel: "Saved:"`, `fills: true` and `options: ["formats"]` is accepted, and a row placing it renders `Saved:` before its value and takes the row's spare columns. The last three are red at the base because a registration-level set leaves every declaration without `variables`, which is `no-resolvers` (`registration-listener.ts:194-196`). At the base the instrument-scoped sentence is what `registration.test.ts:1859` asserts — the red. Also write `providerNameFault`'s own cases in `tests/format.test.ts`, over `answering`; their red is that `providerNameFault` is absent at the base: `$taiknr.spent`, unknown, gives `names $taiknr.spent, which taiknr does not provide`; `$taiknr.saved|short`, where `saved` declares `short` as an own key, gives `undefined`; `$taiknr.saved|toString`, where `saved` declares only `short`, gives `puts |toString after $taiknr.saved, which is no form taiknr declares for it, no modifier and no colour of the theme`; a pending `$taiknr.saved` gives `undefined`; `$other.x`, unknown, with namespaces `["taiknr"]`, gives `undefined`; and `$bar(taiknr.spent)`, unknown, gives the first sentence, and passes at 2.13. Then bind against the lookup, and split the one adapter in two. The binding finds the instrument's composed variable once at bind, from `inspectFormats` over every state's `Parsed` (D8's term), as D6 finds its bar. A state composes it only when its own `Parsed.names` holds it, and reads its set from the lookup's known answer (`variable.composed`). A `refused` answer composes nothing. The read refuses such an instrument before it binds (2.16, 5.4). It parses the set's kind texts with `parsePlain` at bind, under the state's own `formats` where it wrote one, as `instrument-binding.ts:362-372` does today. It composes the selected kind with `resolvePlain`, and hands the text as `preResolved` under that full name. `adaptProvidedDeclaration(name, declaration)` adapts only the declaration's own members, checking `fills`, `options`, each option name and `defaultLabel` in that order (the Exports and signatures section). `adaptProvidedVariables(extension, variables, view, record)` adapts a registration's set and records D13's provider-variable row: scope `variable:<ext>.<name>`, kinds `throw`, `wrong-type`, `promise`, `bad-colour`, and D13's sentences; a `number`'s answer is D7's ('What the bar's slot reads'). Delete `no-resolvers` (`registration-listener.ts:194-196`). The vet calls `adaptProvidedVariables` once the envelope and the variables pass, and its result is `AcceptedRegistration.variables`, or `undefined` when the registration carries no set. Move the default format's parse into the vet as `parseFormat(lookup, defaultFormat, check)`. The vet's lookup answers a name in the extension's own namespace from the set `accept` will hold once this registration is accepted: the arriving set; else the set the registry already holds; else the empty set D9 fixes for a first registration without one. An own name that set lacks therefore answers `unknown`, never `pending`. Every other name is answered from `registry.variable`. The parse's refusal keeps `unparseable-default-format` and the sentence at `registration-listener.ts:234-238`. Once the parse returns, the vet calls `providerNameFault([parsed], lookup, [extension])`, which this task creates in `format.ts` as D12 defines it: a fault refuses with `unparseable-default-format`, carrying the part `${full}'s default format ${fault}`, in the slot 4.3's order gives that kind. Then repair the seven direct calls to the five-argument adapter, each of which either moves onto the adapter that now owns its fact or is deleted with a pointer to its new home. 'A1 a provider variable reads its view' (`tests/registration.test.ts:2274-2285`) is restated over `adaptProvidedVariables("taiknr", { saved: { text: r => typeof r["saved"] === "string" ? r["saved"] : undefined } }, view, () => {})`, and asserts that `adapted.saved.text(readings)` is `$1` and then `$2`. 'A1 a provided colour answers the names the theme carries and refuses the names it lacks' (`:2287-2311`) is restated over `adaptProvidedVariables`, with `saved: { text: () => "$4.10", foreground: () => token }`: `adapted.saved.foreground("$4.10", fakeTheme({ invented: "\x1b[35m" }))` is `invented`, with no fault; and with `bashMode` under `fakeTheme()`, it is `undefined` and records one `bad-colour` fault, scope `variable:taiknr.saved`, with D13's sentence. Delete the test 'A1 a resolver that is not a function is refused' (`tests/registration.test.ts:2313-2317`), because D13 retires `resolver-not-function` and 4.3's 'A member Jefferson cannot use' is its home. 'A1 a default label that is not a string is refused' (`:2319-2322`) calls `adaptProvidedDeclaration("taiknr.savings", declaration)` with two arguments and still expects `{ refused: "label-not-string" }`. Delete the test 'A1 a default format Jefferson cannot parse is refused' (`tests/registration.test.ts:2324-2332`), because from this task the adapter parses nothing; the refusal's homes are the A2 table's 'unparseable default format' row (2.19 (j)) and this task's 'A default format that is not a format', and its 'twice' order belongs to 4.3's two-faults case. `providedReported` (`:2399`, its `registry.accept` at `:2413`) calls `adaptProvidedDeclaration("taiknr.usage", payload.instruments[0])` and then `registry.accept("taiknr", adaptProvidedVariables("taiknr", payload.variables ?? {}, () => ({}) as ReadingsView, () => {}), [adapted])`. Boundary cases: three instruments naming one variable, a form's fault, and a value's fault. Verify: its cases pass at 2.10, the five new cases included, and `providerNameFault`'s own cases pass, its bar case at 2.13.
- [x] 2.10 **The read's resolution.** Its failing test is 2.1's S1b, which turns green here. Also write, first, the configured-instrument cases in `tests/configuration.test.ts`, each red at the base because a shipped instrument declares no such variable: 'Another provider's variable' — the helper registry accepts `taiknr` with `tokensWithheld`, whose text is `"3"`; `thinking` is configured `$thinking $taiknr.tokensWithheld` with the level `high`, and the row's visible text is `Thinking: high 3`; "An extension's variable in another instrument" — taiknr declares the form `compact` on `tokensWithheld` and `model` is configured with the label `""` and the format `$taiknr.tokensWithheld|compact`, and the row renders that form; 'The level's colour in another instrument' — `model` is configured with `label: ""` and `$model $thinking|capitalize` at the level `high`, and the `High` text takes the level's colour; 'One datum, three instruments' — `model` is configured with `label: ""` and `$model via|dim $provider 🤔 $thinking|capitalize`, and the row renders `claude-opus-4 via anthropic 🤔 High` with `via` dim; 'One shared name for one datum' — `model` is configured with `label: ""` and `$contextPercent`, and its row and a row placing `context` show the same percentage; and 'The bar's number beside the text' — the host reports 86,400 of 200,000 tokens and `model` is configured with `label: ""` and `$bar(contextPercent)`, so the bar fills 43.2% of its columns. At the base the read resolves through the declaration — the red. Then hand the read's `variable` lookup to the binding and resolve each row's instrument through it. `ConfigurationSource`'s `variable` is the member the `tests/configuration-source.ts` row pins, and `startup.ts` supplies it there. `ownValues` and `checkProvidedSettings`' `values` read `declaration.composed` (`configuration.ts:218`, `:336`), which 2.2 deleted. They now check a written `formats` for shape only: an object whose every kind's text is a string, with today's sentences, and they keep its texts raw. Once an instrument's formats are parsed, the read calls `inspectFormats` over them once, with `source.variable`; the top level's format is its written one, else `parseFormat(source.variable, declaration.defaultFormat, check)`, and each threshold's is its own written one, else the top level's; `checkProvidedSettings` takes the lookup as a parameter at both its call sites (`:430`, `:665`). When the answer names a composed variable, its set is `source.variable(composed)`'s known `variable.composed`, and every written `formats`, the top level's and each threshold's, is judged against it: a kind its `formats` lacks is D13's `settings-formats-kind`, replacing `:219` and `:339`; and each kind text is parsed with `parsePlain(Object.keys(set.values), kind, text)`, a fault forwarding the parser's sentence, as `settings-formats-parse` on the provided path, which replaces `:347`'s fixed sentence. Each path keeps its prefix: on the document channel, `instrument "<name>"'s` at the top level, and the threshold's place phrase inside a threshold, as `:219` gives them today; on the provided path, `"<name>"'s` at the top level and the place phrase inside a threshold, each followed by `; it renders blank`. When the answer names no composed variable, or is `refused`, a written `formats` is not kept and refuses nothing; 5.3 refuses it for Jefferson's own instrument and 5.4 for any other. 2.16 reads this same call's answer for `second-bar`. Boundary cases: a row placing two instruments, and a row placing an instrument whose format names nothing. Verify: its own cases pass, except 'The bar's number beside the text', which passes at 2.16, where the binding reads the bar variable; and so do 2.1's S1a, S1b and 'The extension registered before the read', 'A notice kind's own values stay local', 'A name with two meanings', 'A retired name (tokens)', 'A retired name (session)' and 'A name an instrument used to own', 2.4's cases its Verify sends to 2.10, 2.7's cases, 2.8's payload case and 2.9's cases. 'a notice cell takes a configured format for its kind, in the document's words' (`tests/configuration.test.ts:1370`) passes too, and the kind-sentence tests pass once 2.19 (k) migrates them (council-readiness-RDY2-2).
- [x] 2.13 **The bar's failing tests.** Write the failing tests first. In `tests/format.test.ts`, each over `parseFormat(lookupWith(), <format>, fgCheck)` with the scenario's input and D13's format-language sentence: **S4a**, D13's `format writes a bar it cannot read: "$bar"; a bar is written $bar(name)` for `$contextPercent $bar`; 'An empty argument'; 'An unclosed argument'; 'A space inside the argument'; 'Two arguments'; and 'A modifier on a bar'. Also in `tests/format.test.ts`, 'An escaped bar': `rendered("model", "\\$bar(contextPercent)")` equals `$bar(contextPercent)`. It is a pin green at the base (measured), and it passes again at 2.19 once (h) migrates `rendered`, as 2.5's 'A dot after a modifier' does. In `tests/configuration.test.ts`, through the document read: 'A bar of a count' — `context` is configured with `$bar(contextTokens)`, the host reports 86,400 tokens, and the track draws full; and 'A bar of a cost' — `cost` is configured with `label: ""` and `$bar(cost)`, and the readings' `totals.cost` is 0.42; rendered at 300 columns the cell is `"█" + "░".repeat(299)` with its escapes stripped, because the drawing floors 0.42% of 300 columns to 1 (measured); at 80 columns it floors to 0, and the case could not fail; and its guard, run once at 2.16, is that with `$cost`'s `number` removed from `components/variables/cost.ts` the cell is `"░".repeat(300)`. Add 'A bar of a value that is no number' in `tests/configuration.test.ts`, where `model` is configured with `label: ""` and `$bar(model)` and the store holds `claude-opus-4`, so the instrument draws its whole track unfilled with no warning; its red is the base's refusal of `$bar(model)`, because `model` declares no bar. **S4c**'s recorded check is `$bar(model)` drawn as an unfilled track (`redgreen-derek.md` S4), so the case above is its restatement and carries no label. Add 'A bar of a composed variable' beside 2.10's composed-variable cases in `tests/configuration.test.ts`: `notice` is configured with `label: ""` and `$bar(notice)` and a cache-miss notice is shown, so the bar draws its whole track unfilled while no notice shown leaves the instrument rendering nothing; and `model` is configured with `label: ""` and `$bar(taiknr.state)` over a provider's composed variable, drawing the same track with nothing reported, because a composed variable is known by the kind text it composes. Add 'A bar in a kind's text' in `tests/format.test.ts`: `parsePlain(["tokens", "cost"], "miss", "$bar(contextPercent)")` throws `formats.miss puts a visual in a plain format: "$bar(contextPercent)"`, and `parsePlain(["tokens", "cost"], "miss", "$bar(contextPercent left")` throws `formats.miss puts a visual in a plain format: "$bar(contextPercent left"`, because `<written>` runs to the end of the format when no `)` follows (D13); the unclosed case's red is the closed one's. Plain mode reads only `$bar(` as a visual: a bare `$bar` in a kind's text stays a name the set does not carry, so it takes D13's value row, as 2.19 (k)'s loop at `tests/format.test.ts:671-681` asserts. Its red is that before this task plain mode reads `$bar` as a value the set does not carry. At the base it throws `names a variable it does not declare: "$bar"` (measured). At the base the bar's text is the declaration's — the red. Then parse `$bar(name)` into the `bar` segment the Exports and signatures section gives, `name` being the argument's full name; refuse every other bar shape with D13's format-language rows; and draw the number of the variable the segment names. Delete the test 'bar is rejected when the declaration has no width-taking variable' (`tests/format.test.ts:68-71`): its subject is retired, its bare `$bar` is S4a's, and its `$anything` is 2.5's bare unknown name. Boundary cases: a bar naming a set's number, a bar naming an unknown name, a bar whose number the row does not hold, and an unclosed `$bar(` in a kind's text. Verify: S4a, 'An empty argument', 'An unclosed argument', 'A space inside the argument', 'Two arguments', 'A modifier on a bar' and 'A bar in a kind's text' pass. 'A bar of a count', 'A bar of a cost' and 'A bar of a value that is no number' pass at 2.16, where the binding reads the bar variable. 'An escaped bar' passes at 2.19.
- [x] 2.14 **The one normaliser.** Write the failing test first: `percentDrawn` in `tests/format.test.ts`, beside `drawBar`'s cases at `:701-709`, asserting `100` for `150`, and `0` for `-5`, `NaN`, `Infinity`, `-Infinity`, `"50"`, `null` and `undefined`, and its input unchanged for `0`, `43.2` and `100`. At the base `percentDrawn` is not exported — the red. Then add `percentDrawn(reading: unknown): number` to `components/visuals/bar.ts`, and make `drawBar` take the normalised number. A21 ('A21 the drawing applies the fill it is handed unchanged, and chooses no colour', `tests/format.test.ts:700-710`) drops `null` from its loop; `drawBar` now takes the normalised number, and `percentDrawn(null)` is this task's direct case. Boundary cases: the seven listed above. Verify: the direct case passes.
- [x] 2.15 **The bar's second call names itself.** Write the failing test first: 'Two width-taking variables', with `$bar(contextPercent) $bar(contextTokens)` and `$bar(contextPercent) $bar(contextPercent)`, asserting D13's `format names a second width-taking variable: "$bar(contextTokens)"` — the second call, as written. At the base the sentence names `"$bar"`, not the call — the red. Then carry the call as written into the sentence. The test is the base test renamed: rename the test 'a second bar rejects naming the second width-taking variable' to 'Two width-taking variables' (`tests/format.test.ts:74-76`), with the two inputs above. The width arithmetic at `format.ts:304-309` is unchanged, and 'bar takes the fourteen columns left by six columns of prose' (`tests/format.test.ts:132-137`) pins it, once 2.19 (b) and (i) move its `$percent $bar` to `$contextPercent $bar(contextPercent)`. Boundary cases: a bar whose text is empty, and a bar whose text fills the row. Verify: the test passes.
- [x] 2.16 **The number's one reading, and the second bar.** Write the failing tests first: **S5a**, **S5b** and **S5c**, in `tests/format.test.ts`; and, in `tests/configuration.test.ts` through the helper's registry, the `second-bar` case 'Two distinct bar arguments across states', where the document's top-level format draws `$bar(contextPercent)` and a threshold's own draws `$bar(contextTokens)` and the document is rejected with `second-bar`'s sentence, plus a provided instrument whose default and configured formats name two bar arguments, refused alone on the ledger. At the base the threshold reads the declaration's number — the red. Then have the binding take the instrument's bar variable from the inspector call 2.9 makes at bind (D6) and read that slot once per sample through `percentDrawn`, and pass the normalised number to `stateAt` and to the bar's drawing in one sample: `stateAt` takes the normalised number (`number`), and its own `reading ?? 0`, its comment at `thresholds.ts:63-75` and the note that a negative reading sits below every threshold go, because the normaliser in `bar.ts` is the one home (design D7; codebase/CB-13). The slot's reading means what D7's 'What the bar's slot reads' states, and the binding and `resolveFormat` apply it as that paragraph says. Rewrite 'A6 a provided bar that is unknown blanks the instrument' (`tests/registration.test.ts:1432`), keeping its title, as the case that proves the bar's text check: its registration carries `variables: { saved: { text: <today's resolver>, number: <today's bar> } }` and `{ name: "usage", defaultFormat: "Used: $bar(taiknr.saved)" }`, which names `saved` only through the bar; with `saved` unreported, the line is `Model: anthropic/claude-opus-4` and nothing is notified; its red is that at 2.16's start the binding reads `declaration.bar` (`instrument-binding.ts:408`), which a provided declaration no longer carries, so the render throws and a fault arrives; its guard, run once at 2.16, is that with the text check removed, the entry draws `Used:` and an unfilled track; and its fixture moves here, so 2.19's sweeps leave it. **S5a**, **S5b** and **S5c** are redgreen's clamp cases — a number below 0, a `NaN` reading, and a number above 100 — and 'A threshold whose own format draws the bar' is 2.16's own case, written in `tests/configuration.test.ts` with the spec's input: `context`'s top-level format is `$contextPercent`, a threshold at 70 gives `$contextPercent $bar(contextPercent)`, and the document is accepted, filling the row's spare columns from 70. S5c's red is only a rename red, and it clears here because the binding reads the bar variable from this task onward, as 2.13's Verify states. The read's `inspectFormats` call (2.10) also answers `second-bar`: a `second-bar` answer rejects the document for Jefferson's own instrument and refuses a provided instrument alone through `source.report` on its path (`configuration.ts:433`, `:654`), with D13's `second-bar` sentence; and 'A format that draws the bar' is the case in `tests/configuration.test.ts` that A23 carries, since the bar is read only when a state's format draws it. Write 'A numeric reading that returns null' in `tests/registration.test.ts`, through `registeredRow`: taiknr registers `variables: { saved: { text: () => "x", number: () => null } }` and `{ name: "usage", defaultFormat: "Used: $taiknr.saved $bar(taiknr.saved)" }`; with `model` and `taiknr.usage` in the row, the line matches `/Used: x ░+$/` and nothing is notified; the same holds for `number: () => undefined`; and its red is that at 2.16's start the binding reads `declaration.bar` (`instrument-binding.ts:408`), which a provided declaration no longer carries. Rewrite A55, keeping its title 'A55 the bar is never read when no state can change what the format renders' (`tests/instrument.test.ts:620-647`). Its declaration loses `bar` and binds through `lookupWith({ counted: { text: () => "75", number: () => { reads++; return 75; } } })`. Its `entry(…)` literal writes `parsed: parseFormat(lookup, "$counted", fgCheck)`, the whole `Parsed`, where it wrote `segments`, and case (ii)'s threshold settings write `parsed` the same way. `lookup` is that `lookupWith` instance. From 2.9 the binding reads `ConfiguredInstrument.parsed` (the Exports and signatures section). (i) With the top-level format `$counted` and no list written, `fills` and `render` on one sample leave `reads` at 0. (ii) With the top-level format `$counted` and a threshold at 50 whose own format is `$counted $bar(counted)`, `fills` and `render` on one sample leave `reads` at 1, and the render draws the bar. Its red is (ii): at 2.16's start the binding reads `declaration.bar` (`instrument-binding.ts:408`), which the rewritten declaration does not carry. Migrate `tests/thresholds.test.ts`'s base cases one at a time, because `stateAt` now takes the normalised number. 'A16 0 and 100 apply at their own numbers' keeps its title, and its `-0.1` assertion (`:180`) goes, because A18 is the negative reading's one home. 'A17 an unknown reading counts as 0, and the top level stays in force otherwise' keeps its title, and for each of `undefined` and `null`, `stateAt([{ activeAt: 0 }], percentDrawn(reading))?.activeAt` is 0 and `stateAt([{ activeAt: 70 }], percentDrawn(reading))` is undefined. Rename the test 'A18 a negative reading sits below every threshold' to 'A18 a negative reading draws as 0, so the state at 0 is in force' (`tests/thresholds.test.ts:190-192`), which asserts that `stateAt([{ activeAt: 0 }, { activeAt: 50 }], percentDrawn(-1))?.activeAt` is 0. Boundary cases: a threshold at 0, a threshold at 100, and no threshold; a set whose format names no bar, and one whose format names two. Verify: the tests pass, and S5a, S5b and S5c pass.
- [x] 2.17 **The declaration's `bar` leaves, and `option-without-bar` retires.** Write the failing tests first: `context`'s declaration carries no `bar`, and its options list `BAR_OPTIONS` (rewrite `tests/instrument.test.ts:93-104` to assert that); and 'An option named without a bar' — a registration naming `thresholds` with no bar is accepted. At the base `bar` is a member, and such a registration is refused with `option-without-bar` — the red. Then remove `bar` from `InstrumentDeclaration` and from every declaration that carried it, remove `option-without-bar` from `ProvidedRefusal` (`instrument-binding.ts:96`) and its check (`:206`), and keep `BAR_OPTIONS` in `context`'s options until 5.3 deletes the constant. Until then the key check still reads `declaration.options`, and a provided declaration's opt-in is its offer. Rewrite A40, in two tests. Rename the test 'A40 a registration naming an option without a bar is refused, with its own kind' to 'A40 a registration naming an option without a bar is accepted' (`tests/registration.test.ts:2600-2615`): for `["thresholds"]` and `["fill"]`, the row naming `taiknr.usage` renders the instrument's text, not the placeholder, and no warning arrives. 'A40 the first offending option decides, and each refusal names it' (`:2617-2632`) keeps its title, and its cases become `["seconds", "thresholds"]` and `["thresholds", "seconds"]`, each refused with the `seconds` sentence; its `["fill"]` case goes. Delete the test 'every shipped declaration that can draw a bar declares the two options, and none else does' (`tests/instrument.test.ts:553-561`): the requirement it proves is REMOVED in this delta, and this task's rewrite of `:93-104` holds the interim fact that only `context` offers `thresholds` and `fill`. Boundary cases: a declaration that never carried `bar`, and a declaration whose options list `BAR_OPTIONS`. Verify: the tests pass, and the deleted test is gone with nothing left reading a declaration's `bar`.
- [x] 2.19 **The tests the swap breaks.** With the set's files, the language and the bar in place, migrate the suite's fixtures and assertions to the new shapes: (a) every registration built through the published contract moves to registration-level `variables` and namespaced default formats, in `tests/registration.test.ts`, `tests/configuration.test.ts` and `tests/jefferson.test.ts`; 'A8 a provider's name may be anything outside jefferson.' (`tests/registration.test.ts:2130-2143`) registers the extension `taiknr`, carrying `registration.variables`, with the instrument `savings.total`, a row names `taiknr.savings.total`, as the scenario 'A name of any shape' states, and the message names `taiknr.savings.total`, while `Registration<"Taiknr Pro">` no longer compiles (2.3) and 4.3 refuses that extension name. D9 fixes an extension's set at its first accepted registration this session, so a test that registers one extension twice in one session carries every variable on the first registration and none on the later one, whose default formats name the first's. Four cases take that shape: 'A2 a second registration adds a field and an instrument' (`tests/registration.test.ts:647`) proves 'A later registration without variables', its first registration carrying `fields: { saved: "string" }`, `variables` for `saved` and `omitted`, and no instruments, its second carrying `fields: { omitted: "string" }` and `{ name: "savings", defaultFormat: "Saved $taiknr.saved, omitted $taiknr.omitted" }`, and the line still reading `Saved $4.10, omitted 2k`; 'A2 a second claim on a taken name is refused, and the first keeps rendering' (`:232`), whose second registration's two declarations carry no `variables` and name `$taiknr.saved`, so `name-taken` refuses it; 'A2 a different-type redeclaration is refused and the first stays intact' (`:695`), whose second registration carries `fields: { saved: "number" }` and `{ name: "total", defaultFormat: "$taiknr.saved" }`, so the fields' sentence refuses it; and the A2 refusal table's 'a taken name' row (`tests/registration.test.ts:344-347`), whose second emit is `{ extension: "taiknr", instruments: registration.instruments }`, so `name-taken` refuses it with its sentence; (b) every bare `$bar` and every declaration's `bar` member, in every test file that writes one, moves to `$bar(name)` and `variables.<x>.number`; (c) each `failed to render` assertion whose fault `adaptProvidedVariables` records moves to D13's provider-variable sentence, and each one `containProvided` records stays until 4.4 moves it to `render-threw`; every `its bar …` and `its colour …` part in `tests/registration.test.ts` — a `message`, a `part` string or a table's last column — moves to the `number` and `foreground` sentences D13 states, and after (c) `rg -n "its (variable|bar|colour|form|value|select)\b[^\"']{0,20}(threw|returned)" tests/registration.test.ts` prints only the assertions `containProvided` records: A6's two `then`-getter cases (`:1927`, `:1940` today), A57 (`:2354`) and A44 (`:2693`), which 4.4 moves; in 'A6 every provided member fault part is exact' (`tests/registration.test.ts:1704`), each table row gains the line it expects: the bar cases whose number returns a value expect the model, then `x` and an unfilled track (`/x ░+$/`), because a returned non-number draws 0 and keeps the text (D7) — 'a bar that returns text', 'a bar that returns NaN' and 'a bar that returns a promise', plus an added 'a bar that returns a boolean' (`number: () => true`); 'a bar that throws' still expects `Model: anthropic/claude-opus-4` alone; the form and select cases are unchanged; and every case still expects one fault, in D13's `number` sentence; (d) the whole-text-timed and `shownUntil` fixtures change only their declaration shape here — part 2 migrates them; (e) the `noticeSeconds` assertions, the name-keyed gate and `tests/configuration-source.ts`'s `noticeGate` stay as they are, because the notice's own time is part 2's; (f) no `Readings` literal gains a member in this part; (g) `tests/format.test.ts:683-687`'s `resolvePlain` case passes the composed set in place of the declaration; (h) every call the new signatures break, in `tests/format.test.ts`, `tests/instrument.test.ts`, `tests/row-renderer.test.ts` and `tests/session-data-feed.test.ts` — `parseFormat(declaration, format, check)` becomes `parseFormat(lookupWith(…), format, check)` and an assertion on its result reads `.segments`; the nine plain-mode calls (`tests/format.test.ts:403`, `:655`, `:663`, `:678`, `:685`, `:687`; `tests/instrument.test.ts:528`, `:546`, `:708`) become `parsePlain(Object.keys(composed.values), kind, format)`; `resolveFormat` passes the lookup and its options object; `instrumentBindings` takes 2.9's signature, and a `ConfiguredInstrument` literal writes `parsed` where it wrote `segments`; A56's `Honoured` (`tests/instrument.test.ts:655`) reads `Parameters<typeof instrumentBindings>[2]`, where 2.9's signature puts the configured map. In 'two status cells in one render ask the host once and read the same text' `instrumentBindings(fgCheck)(declaration)` (`tests/session-data-feed.test.ts:304`) becomes `instrumentBindings(fgCheck, lookupWith())(declaration)`, with `lookupWith` loaded by `await import("./lookup.ts")` beside that case's other loads (`:296-300`), because `$status` is parsed at bind and `lookupWith()` answers it; and every `InstrumentDeclaration` literal in a test that carries `variables`, `variableForms`, `variableFg` or `composed` passes them to `lookupWith` as Jefferson's extra set, in D3's shape, and keeps only a declaration's members, its `bar` being (b)'s. These are `priceFixture` (`tests/format.test.ts:334`) and, in `tests/instrument.test.ts`, the literals at `:489`, `:604`, `:674` and `:694`. Rename the test 'the pre-resolved value wins over the declaration's resolver' to 'the pre-resolved value wins over the variable's own text' (`tests/format.test.ts`), because the case's subject is a variable's own text and the declaration no longer holds a resolver. Delete the test 'a variables record with no prototype uses the same own-property rule' (`tests/format.test.ts:228-235`). Its subject, a declaration's own variables record, is retired, every set the registry holds is a plain object, and 2.6's own-key case is the rule's home at the lookup. A55's `counted` (`tests/instrument.test.ts:625`) is 2.16's, and `boom` (`tests/configuration.test.ts:1023`) is 2.8's, as the `shipped.ts` Exports row states. The shipped `notice` (`noticeInstrument`, `tests/format.test.ts:12`) carries none; the plain-mode rule above and (g) read its set from `SHIPPED.variables.notice.composed`; two `registry.accept` calls take their set: `tests/configuration.test.ts:963` becomes `registry.accept("taiknr", { saved: { text: () => "$4.10" } }, [{ name: "taiknr.savings", defaultFormat: "Savings: $taiknr.saved", options: FOUNDATIONAL_OPTIONS }])`, and `tests/registration.test.ts:2107` becomes `registry.accept("taiknr", undefined, [declaration])` with its literal losing `variables`, while the adapter sites in `tests/registration.test.ts` are 2.9's; its check is `pnpm typecheck`, because every unswept call fails it; (i) the retired-name sweep — every format string in the suite that names a retired name moves to its 'Now' name in design's clean-break table, the retired names being `$level`, `$tokens`, `$window`, `$percent`, `$input`, `$output`, `$cacheRead`, `$cacheWrite`, `$name` and a bare `$bar`, and the sweep leaves alone a notice kind's text, where `$tokens` and `$cost` are the composed set's values, and a case that asserts a retired name is refused (S1a); its check is the suite's run, because an unswept name rejects its document or fails its parse; (j) 'A2 every registration refusal part is exact' (`tests/registration.test.ts:323`), whose table is at `:336-401` — a row whose kind survives keeps its sentence, with its fixture in the new shape; the rows for 'no resolvers', for `bar`, `variableForms`, `variableFg` and `composed`, for 'formats with no composed set', for 'resolver not a function', for 'a variables entry named __proto__', for 'a composed kind Jefferson cannot parse' and for 'a variables that is not a map' are deleted, because 2.4's five-member case, 2.4's accepted `formats` case and 4.3's variable and envelope cases replace them; and two rows change: 'unparseable default format' takes D13's unknown-name sentence, and 'a modifier on the bar' writes `$bar(taiknr.pct)|bold` over a variable `pct` that carries `number`, asserting D13's modifier sentence; (k) the sentence sweep, after (j). The fixtures first: a format that names a variable no registration declares (`$spent`, `$added`, `$nope`, `$label`) keeps the name bare; a document format that names a provider's declared variable bare moves to its namespaced name (`$saved` becomes `$taiknr.saved`), as (a) moves a default format; A3's 'a name neither a modifier nor a colour' writes `$taiknr.saved|bold|wobble` and keeps its sentence, because a `|name` directly after a namespaced variable is D12's check's (4.5). Then the assertions take D13's sentences: a format's `names a variable it does not declare: "$x"` becomes `names a variable Jefferson does not provide: "$x"`; in a kind's text, a bare `$bar` included, it becomes `formats.<kind> names a value its composed variable does not carry: "$x"`; a kind's text's `format puts a modifier in a plain format: "|<name>"` becomes `formats.<kind> puts a modifier in a plain format: "|<name>"`, so `tests/format.test.ts:403-404` passes the kind `"miss"` and expects `formats.miss puts a modifier in a plain format: "|accent"` and the loop at `:671-681` passes `"miss"` and expects `formats.miss ${detail}`; the provided path's `is configured with a format naming "$x", which the instrument does not declare` becomes `…, which Jefferson does not provide`, `BLOCK_ONLY_PART` included; `formats names a kind it does not carry: "<kind>"` becomes `formats names a kind $notice does not carry: "<kind>"`; the provided path's `is configured with a formats kind "<kind>", which the instrument does not carry` becomes `"taiknr.savings"'s formats names a kind $taiknr.state does not carry: "<kind>"`; and `is configured with a formats kind "busy" whose format Jefferson cannot parse` becomes `"taiknr.savings"'s formats.busy names a value its composed variable does not carry: "$nope"`. Its check: after (j) and (k), `rg -n 'names a variable it does not declare|format naming "[^"]*", which the instrument does not declare|which the instrument does not carry|names a kind it does not carry|whose format Jefferson cannot parse' tests/` prints nothing. At the base the pattern listed those sites and no others, the `is configured with "<key>"` option lines excluded; the sweep is this clause's, so no run has passed it yet. Boundary cases: a registration carrying no set, a registration carrying a set and no declarations, and a fixture whose format names a set variable. Verify: `pnpm typecheck` is clean; no file fails to load on a removed export; the whole suite passes except the export pin, "every shipped file's exported keys are pinned, and registration is the only contribution surface", which passes at 2.20.
- [x] 2.20 **The export pin.** Add the rows the Exports and signatures section gives for the pin the Pin rows section names, for every new file and every changed export, and follow the pin rule that section states for every file whose runtime exports this change changes. Its cases are in `tests/jefferson.test.ts`. Boundary cases: a file whose export is a type only, and a file whose export is a constant. Verify: the pin passes with every row as the files stand at 2.21.
- [x] 2.21 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. Every `test(...)` title the base suite holds is still a title in it, except the tests a group-2 task deletes or renames by title. Those tasks' 'Delete the test …' and 'Rename the test … to …' clauses are the one list of them. Boundary cases: none.

## 4. The provider's boundary and its one check

- [x] 4.1 **The boundary's failing tests.** Write the failing tests first: S2 restated — `model` is configured with `label: ""` and `$taiknr.saved` and is accepted while `taiknr` is pending, and its row renders `blank` (`DEFAULT_CELL_TEXT`); once `taiknr` registers, the join swaps the holder; once `taiknr` reports, the row renders `$4.10`. At the base `model` declares no such variable, so the document is rejected, and redgreen S2 records that its definition case's assertion was relaxed — the red. Add the boundary's own cases by title, in `tests/configuration.test.ts` through the helper's registry: 'A dot and a name after it', 'The extension not yet registered', 'Two extensions, in either order', 'The extension's registration is refused', 'A provided instrument's own variable's form, registered late' — where `taiknr.savings` is configured `$taiknr.saved|short`, taiknr declares `short` and registers after the read, and the row renders the form (green at 4.5) — and 'A provider's variable inside the bar'. 'The extension registers later' is written in `tests/registration.test.ts` through `harness()`, as A7 is: the document configures `model` with `label: ""` and `$taiknr.saved`; in `afterSessionStart` the test reads `running.repaints()`, emits taiknr's registration, and asserts the count rose by exactly 1; after taiknr's report, the row renders the value. 'Still unregistered at startup' is written in `tests/registration.test.ts` beside `:281`, asserting `namespace-unregistered`'s sentence as `acceptedWarning(path, unknownNames, pendingNamespaces)` composes it, and it gains its other half: taiknr registers from its own `session_start` handler after Jefferson's read, the held `model` binds, and the startup warning names no namespace. Boundary cases: a namespace that registers after the read, one that never registers, and one whose registration is refused. Verify: red at the base's absent hold and join, as S2 records.
- [x] 4.3 **The vet's order and its checks.** Write the failing tests first, in `tests/registration.test.ts`, each asserting D13's sentence by its kind string: `unspellable-name` for the extension, written both `Taiknr Pro` and `taiknr-pro` ('An extension name a format cannot spell'), for the variable `tokens.withheld` and for `tokens-withheld` ('A variable name a format cannot spell'), and for the form `tokens.withheld`, the scenario's input, beside `short-form` ('A form name a format cannot spell'); `variable-member-unusable` for `saved`, a variable carrying `text: () => "x"` and `number: "50"`, refused with D13's sentence naming `saved` and `number`, for a `text` that is a string ('A member Jefferson cannot use', whose case also writes a declaration whose `defaultFormat` is `5`, refused with the kept `no-default-format` sentence `"taiknr.savings" carries no default format`), for both `text` and `composed`, and for neither ('A variable with both text and composed'), and for `composed` with `forms` and `composed` with `number` ('A composed variable with forms or a number'); `unparseable-composed-format` for the kind text `$nosecs left` against values `{ secs }` ('A composed kind text that does not parse'); and `foreign-namespace` for a default format `$other.x`, with `other` registered and without it ('A default format naming another extension's variable'). Add the two two-fault cases: the `Taiknr Pro` extension with a declaration carrying `bar`, where `unspellable-name` wins; and a variable fault beside a declaration fault, where the variable's sentence wins. Its red is no spike check; `redgreen-derek.md` 'Not verified'. 'A default format naming another extension's variable' is red at 4.3's start, because nothing refuses `$other.x`: with `other` registered the vet's parse answers it known, without it the parse collects it as pending, and both registrations are accepted. Add the case 'An option outside the accepted set': `options: ["seconds"]` is refused with `registration-listener.ts:214-218`'s sentence, a pin green since 2.9. Add the envelope case `{ extension: "taiknr", variables: "x", instruments: [] }`, refused with the `variables` row D13 gains, and the case 'a variables entry named __proto__': `variables: Object.defineProperty({ saved: { text: () => "s" } }, "__proto__", { value: { text: () => "x" }, enumerable: true })` is refused with `unspellable-name`'s sentence `taiknr's variable __proto__ cannot be written in a format`; a copy that assigns entries loses the key, and the registration is then accepted, which is the red. Then add `foreign-namespace`, which reads the `parsed.names` of the default format 2.9 parses in the vet, and order the vet's checks, the first fault winning: the envelope (`registration-not-object`, `registration-no-extension`, `jefferson-claim`, the extension's spelling, `no-instruments`, `variables-after-first`, then a `variables` that is present and is not a plain object); then each variable, in key order; then each declaration (`declaration-not-object`, `declaration-no-name`, `name-taken`, `name-repeated`, `retired-member`, `no-default-format`, `adaptProvidedDeclaration`'s four checks in the Exports section's order, `unparseable-default-format`, then `foreign-namespace`, then `notice-outside`, which 5.7 adds); then the fields. Boundary cases: a fault in the envelope beside one in a declaration, a fault in a variable beside one in a declaration, and two faults in one declaration — `defaultLabel: 4` beside `defaultFormat: "Spent $taiknr.spent"`, refused with `label-not-string` because the adapter's checks come first, which takes over the deleted base test's 'twice' case (council-codebase-CB-3). Verify: the cases pass.
- [x] 4.4 **The outer boundary's scope.** Write the failing tests first, in `tests/registration.test.ts`: the three cases 'The boundary follows the variable' lists — 'Another instrument naming a provider's variable', 'A then getter that throws in a shipped instrument' and 'Two instruments and one escaping variable' — each asserting `render-threw`'s sentence `an instrument naming taiknr's variables failed to render` (codebase/CB-14), and the pin 'A throw that escapes while the state is chosen', A57, whose sentence moves the same way. Move the assertions `containProvided` records to `render-threw`'s sentence `an instrument naming taiknr's variables failed to render`: 'A6 a thenable whose then getter throws is contained, provider-first' and '…, Jefferson-first' (`tests/registration.test.ts:1920-1942`), 'A44 a state chosen inside a provided instrument's boundary keeps the top level's geometry' (`:2667`) and 'A57 a throw that escapes while the state is chosen costs one entry' (`:2334`). At the base a shipped instrument naming `$taiknr.x` is unwrapped, so its `then` getter's throw escapes `render` (T4, measured) — the red. Then wrap the instrument by its `namespaces` rather than its name, and have `containProvided(instrument, namespaces, record)` take them. Boundary cases: a form's fault, a value's fault, and a fault in the instrument's own text. Verify: the three cases pass, each asserting `render-threw`'s sentence.
- [x] 4.5 **The join and the read's check.** Write the failing tests first, in `tests/configuration.test.ts` through the helper's registry: S2's three moments, and the join's own cases by title — 'Two extensions, in either order', 'The extension's registration is refused' and 'A dot and a name after it'. Write 'A provided instrument's format names a colour the theme does not have' too: taiknr is registered before the read with `saved`, and the declaration `taiknr.savings`; the document configures `taiknr.savings` with `$taiknr.saved|acccent`, beside a row placing `path`; `taiknr.savings` alone is refused, and its rows render `blank`; there is one `unknown-provider-name` record with D13's second sentence, naming `taiknr.savings` and `|acccent`; and the row placing `path` renders. Its red is that at the base `$taiknr` is read as the name. Then extend 2.1's 'The extension registered before the read', the second half of readiness/RDY-4: on its input, `thinking` alone is refused and its rows render `blank`, the ledger holds one `unknown-provider-name` record with D13's first sentence for that row — `thinking` names `$taiknr.nosuch`, which `taiknr` does not provide — and the row placing `path` still renders; its red is group 2's behaviour, in which `thinking` merely blanks. At the base there is no join — the red. Then the cases D12's check needs: 'A |name after a provider's variable' — `thinking` is configured `$thinking $taiknr.saved|bogus`; when taiknr registered before the read, `thinking` alone is refused, its rows render `blank`, the row placing `path` renders, and there is one `unknown-provider-name` record with D13's second sentence; when taiknr registers after the read, `thinking` is held, then refused at the join with the same record. A boundary case: `model` with `label: ""` and `$taiknr.saved|warning`, where taiknr registers after the read — with no form `warning`, the value renders in `warning`'s foreground; when taiknr declares a form `warning`, the form renders. And 'Two rows placing one held instrument': two rows place `model`, configured `$taiknr.saved`; both render `blank` while it is pending and `$4.10` after the join, and the startup warning carries one `namespace-unregistered` part. Also add 'A registration in session two leaves a footer held on its namespace untouched', in `tests/registration.test.ts`, written through `harness()` beside 'A4 a registration in session two leaves session one's footer untouched' (`:942`). The document places `model`, configured with `label: ""` and `$taiknr.saved`, written the way 4.1's 'The extension registers later' writes its document. Session one starts with taiknr unregistered, and its row renders `placeholder()`; then `session_shutdown` is dispatched, and session two starts, where in its `afterSessionStart` taiknr registers `variables: { saved }` and reports `$4.10`. Session two's row renders `$4.10`, and session one's footer still renders `placeholder()`. Its red is that at 4.5's start nothing holds `model` on the fallback, so session one's row is not the placeholder; its guard, run once at 4.5, is that with `releaseWatches` clearing only the name watches, the last assertion fails. Then add the join, the `watchExtension` registration through the member the `tests/configuration-source.ts` row pins, and the one provider-dependent check, which holds D13's `unknown-provider-name` rows for `$ext.x`, a `|name` after one, and `$bar(ext.x)`; the read calls it, and so does the join. The fourteen `acceptedWarning(path, unknownNames)` calls in `tests/configuration.test.ts` (`:210`, `:244`, `:257`, `:265`, `:271`, `:281`, `:293`, `:301`, `:369`, `:953`, `:967`, `:991`, `:994`, `:1000`) each pass that same read's `pendingNamespaces` as its third argument. `startup.ts`'s `resources_discover` handler hands `acceptedWarning` only the pending namespaces whose extension `registry.hasRegistration` still answers false, as it filters `unknownNames` at `startup.ts:64`. Boundary cases: two namespaces, one namespace, and no namespace. Verify: its cases pass; S2 passes — `blank` while pending and `$4.10` after the join — 'The extension registers later' passes, and 'A dot and a name after it' and 'The extension's registration is refused' each assert `DEFAULT_CELL_TEXT` while held (codebase/CB-1).
- [x] 4.7 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. Boundary cases: none.

## 5. The options the formats name

- [x] 5.1 **The key policy's failing tests.** Write the failing tests first, in `tests/configuration.test.ts`: **S7a**, the shipped `path` given a `formats` object, rejected with `instrument "path"'s formats need a composed variable`, and **S7b**, the shipped `context` writing `$contextPercent` and a threshold, rejected with `instrument "context"'s thresholds need a bar` — both document-channel cases, red at the base and green at 5.3 — and two more document-channel cases, each red at the base because it is not rejected with that sentence and each green at 5.3: 'A format that leaves the bar out', where `context` is configured with `$contextPercent` and `thresholds: [{ activeAt: 50, label: "hot" }]`, and 'A list that changes only the fill', where `context` is configured with `$contextPercent` and `thresholds: [{ activeAt: 50, fill: { fg: "accent" } }]`, each rejected with `instrument "context"'s thresholds need a bar` — and the provided-instrument cases as further clauses: `option-without-format`'s `fill` sentence; a provided instrument given a key its declaration does not offer, refused alone with `configuration.ts:284`'s sentence, `"<name>" is configured with "<key>", which the instrument does not declare`; 'A written format that drops the default's composed variable', where `notice` is configured with the format `!` and `formats: {"miss": ""}`, rejected because a written format replaces the default (design D8); and 'A provided instrument without a bar': a provided instrument that offers `thresholds` while its formats draw no bar is given a `thresholds` list beside a sibling. In both load orders it alone is refused, with D13's `option-without-format` thresholds sentence, its rows render `blank`, and the sibling renders. Write 'Thresholds on another instrument's bar' with the spec's input: `model` is configured with `label: ""`, the format `$contextPercent $bar(contextPercent)` and a threshold at 90 whose format is `$contextPercent|error $bar(contextPercent)`, so from 90 the percentage takes `error`'s foreground and below 90 the top level's; its red is `configuration.ts:452`'s unknown-option sentence for `thresholds`. At the base the key policy reads the declaration's options — the red. S7a, S7b and the rest are written in `tests/configuration.test.ts`. Boundary cases: a key the parse supports, a key the parse does not, and a key the declaration does not offer. Verify: red at the base's absent parse-driven policy, as S7a and S7b record; 'Thresholds on another instrument's bar' passes at 5.3.
- [x] 5.3 **The key policy.** Its failing tests are 5.1's S7a, S7b and 'Thresholds on another instrument's bar', which turn green here, and the options assertion council-readiness-RDY1-1 gives. At the base the policy reads the declaration — the red. Then set the policy from the parse, using the inspector 2.5 created. A written `formats` that 2.10 left unkept on Jefferson's own instrument, whose D8 list holds no extension's name, is refused here with `option-without-format`'s formats branch, on the document channel. Create `OFFERED_OPTIONS` beside `FOUNDATIONAL_OPTIONS`, as the Exports and signatures section defines it; point the ten other shipped declarations' `options` and `adaptProvidedDeclaration`'s accepted option names at it, and `notice`'s at the list the Exports section gives; delete `BAR_OPTIONS`; and, in this same task, edit `instrument.ts`'s pin row to `DEFAULT_CELL_TEXT`, `FOUNDATIONAL_OPTIONS` and `OFFERED_OPTIONS`. Its failing tests also add the declarations test's options assertions (`tests/instrument.test.ts:90-94` and `:102`, as 2.2 and 2.17 left them), rewritten as `assert.deepEqual(declaration.options, name === "notice" ? [...OFFERED_OPTIONS, "seconds"] : OFFERED_OPTIONS)` for every shipped declaration; their red is that only `context` offers `thresholds` and `fill` at this task's start. Boundary cases: a key whose parse is refused, a key whose parse is accepted, and a key the declaration does not offer. Verify: the test passes, 5.1's cases pass, and 'a notice cell takes the declared seconds, or the declared default of ten' (`tests/configuration.test.ts:1348`) and 'a seconds value outside the bounds rejects the document and names the option and the value' (`:1356`) still pass.
- [x] 5.4 **The provider's dependent check.** Write the failing tests first, each in both load orders, in `tests/configuration.test.ts`: 'A provider's composed variable, in either order'; 'A second composed variable from a provider', with `second-composed`; 'formats over a provider's variable that is not composed', with `option-without-format`'s `formats` branch; 'A provided instrument's formats over Jefferson's variables'; "A provided instrument's formats", where taiknr's `state` is composed with the kind `busy` and the value `secs`, taiknr's declaration is `{ name: "status", defaultFormat: "$taiknr.state", options: ["formats"] }`, the block gives `taiknr.status` `formats: {"busy": "working $secs"}`, the option is accepted, and once `state` selects `busy` and `secs` hands out `12` the row renders `working 12`; `settings-formats-kind` for a kind the composed variable does not carry; and `settings-formats-parse` for a kind text `$nosecs`. At the base the check judges no composed rule — the red. Then make the check depend on the provider's registration, adding the composed rules to that same function: `second-composed`, the `formats` branch of `option-without-format`, `settings-formats-kind` and `settings-formats-parse`. For an instrument whose D8 list holds an extension's name, the kind and kind-text rules 2.10 applies at the read move into this function, keeping 2.10's sentences and prefixes, and a written `formats` that 2.10 left unkept on such an instrument takes the `formats` branch here. Boundary cases: a provider registered before the read, after the read, and never. Verify: the cases pass in both orders.
- [x] 5.7 **`$notice` stays with the notice instrument.** Write the failing tests first: the five cases of "`$notice` is shown only by the notice instrument", which are 'Another instrument naming the notice' (a document configures `thinking` with `$thinking $notice`; the document is rejected, the default row renders, and the warning names `thinking` and `$notice`), "A threshold's own format naming the notice" (`context`'s threshold at 70 gives `$notice $bar(contextPercent)`, and the document is rejected), "A provided instrument's format naming the notice" (the document configures `taiknr.savings` with `$notice`, and taiknr registers before or after the read; in both orders `taiknr.savings` alone is refused, its rows render `blank`, and the rest renders), 'The notice instrument's own formats' (`notice` is configured `⚠ $notice|accent`, and the document is accepted), and 'A provider's default format naming the notice' (taiknr's default format is `$taiknr.saved $notice`, and the registration is refused with one warning naming the instrument and `$notice`). Add three cases where `$notice` sits beside a provider's composed variable. Each uses taiknr's composed `state` from 5.4's "A provided instrument's formats" (the kind `busy` and the value `secs`): 'A notice beside a provider's composed variable', where a document configures `thinking` with `$taiknr.state $notice` and taiknr registers before the read or after it, and in both orders the document is rejected, the default row renders, the warning names `thinking` and `$notice`, and no `second-composed` record arrives; and 'A provider's default format naming the notice beside its composed variable', where taiknr's default format is `$taiknr.state $notice` and the registration is refused with one `notice-outside` warning naming the instrument and `$notice`; and, third, 'A provided instrument naming the notice beside its composed variable', a case in `tests/configuration.test.ts` through the helper's registry, where taiknr declares the instrument `{ name: "status", defaultFormat: "$taiknr.state", options: ["formats"] }` and the document configures `taiknr.status` with the format `$notice $taiknr.state`, and in both load orders `taiknr.status` alone is refused, its rows render `blank`, the ledger holds one `notice-outside` record naming `taiknr.status` and `$notice`, and no `second-composed` record arrives, its red at 5.7's start being that 5.4's check refuses it with `second-composed` in both orders. The first two cases' red at 5.7's start: with taiknr registered before the read, 5.4's check refuses `thinking` alone with `second-composed`; with taiknr registering after it, `thinking` is held and the join refuses it with `second-composed`; in neither order is the document rejected; and the vet accepts the registration, because it holds no `notice-outside`. Six are written in `tests/configuration.test.ts` through the helper's registry; the two default-format cases are written in `tests/registration.test.ts`. Each asserts D13's `notice-outside` sentence. The red: at 5.7's start the shared set answers `notice`, so the four refusal cases stated before the added one are accepted, and the default-format case's registration is accepted too; the pin is green at the base. Then add `namesJeffersonComposed` to `format.ts`, beside `inspectFormats`, with the signature the Exports and signatures section gives, as D20's one predicate, with the rule and the callers' order D20's 'The mechanism' states. Its three call sites are D20's: the read refuses Jefferson's own instrument when the predicate holds and the instrument is not `source.noticeGate.name`, the only caller that can hold the notice instrument; the provided path (`configuration.ts:433`, `:654`) and the vet refuse when the predicate holds, because a provided instrument is never under `jefferson.` (`registration-listener.ts:151-156`; `configuration.ts:429`). The vet calls `namesJeffersonComposed([parsed], lookup)` on the default format 2.9 already parses, with the vet's lookup, and takes the slot 4.3's order gives `notice-outside`. In this same task, add `namesJeffersonComposed` to the `format.ts` row of `tests/jefferson.test.ts`'s pin, as the Pin rows rule requires. Boundary cases: an instrument naming `$notice` beside one naming a pending namespace; a provider whose default format names only `$taiknr.saved`; and `thinking` configured `$notice $bar(contextPercent) $bar(contextTokens)`, rejected with `notice-outside`, not `second-bar`. Verify: the eight cases pass, and the seven refusals name the instrument and `$notice`.
- [x] 5.6 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. Boundary cases: none.

## 6. The finished change's verification

- [x] 6.1 **The suite's two runs.** Run `pnpm typecheck` and `pnpm test` twice on the finished change. Verify: both runs are green and the counts match.
- [x] 6.2 **The proof map's walk.** Walk the Scenario proof map row by row, and run its check script from the repository root. Verify: the script prints nothing and exits 0. Every Test cell's title, except the two rows whose Test cell names 2.3's CI step and fixture compile, is a `test(...)` title in the row's file (its own path prefix, else its requirement's) that passes in 6.1's run and whose assertions hold its scenario as the map's kinds state. Those two pass when 2.3's Verify commands, rerun here on the finished change, give the exit codes and the count 2.3's Verify states; a miss fails this task, which never writes a proof.
- [x] 6.3 **The change's own validation.** Run `openspec validate shared-variables --strict` and `openspec validate --specs --strict`. Verify: both commands exit 0. Before PR #26 archives, the only "Archive would refuse this delta" lines are the two INFO lines for "A faulting bar is unknown, and blanks only a drawn bar" and "A threshold compares the bar's own reading" (settled redgreen-8). After it archives, the Migration Plan's step 4 holds: no such line.
- [x] 6.4 **The export pin's final run.** Run the export pin's own test. Verify: it passes and its rows match the Exports and signatures section.

## 7. Joel's own observation

This group changes no code. Its task is Joel's, and the writer of this file never ticks it.

- [ ] 7.1 **Joel's observation.** Joel runs the finished change in his own pi, after rewriting his own `~/.pi/agent/pi-jefferson.json` with the two edits the Migration Plan names, and reports what he sees. The writer of this file records his words verbatim and ticks this task only on his report. Boundary cases: none.
