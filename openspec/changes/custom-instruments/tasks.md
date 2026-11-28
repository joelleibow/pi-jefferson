# Tasks

Every task names the behavioural test that fails before its code and the way the task is verified. A
test's label is the check in `redgreen-derek.md` that went red at the base commit and green on the
spike build. Where the spike built no check for a behaviour, the task says so and cites the section of
`redgreen-derek.md` that records it as unbuilt, so the red is stated rather than assumed.

Vocabulary follows ADR 0015: a row holds instruments, and an instrument names variables. No task
introduces "cell", "entry", "module" or "widget" into a user-facing name, an option, a warning or a
document sentence.

Markdown documentation is not a task. `README.md`, `docs/`, `AGENTS.md`, `ARCHITECTURE.md` and the
ADRs are Bambadjan's docs pass, which follows Implement. The Migration Plan's re-diff gate and the
merge happen after this branch's PR and are not tasks either.

A case written before the task that creates what it imports loads that module inside its body with
`await import(...)`, as `tests/instrument.test.ts:77` does. Its file keeps loading, and only the case is
red until then. A static import of a missing export fails every test in the file.

Task numbers 2.18, 3.1, 4.2, 5.2 and 5.5 were deleted in this round of review. They are left unused,
and no task is renumbered, so every reference in this file and in the design stays valid.

## File Boundary

### Create

| Path | What it holds and why |
|---|---|
| `extensions/jefferson/components/variables/variable.ts` | The variable model: one variable's text, forms, colour, number, last-change instant and composed set, the three-way answer a lookup gives, and the one key builder. Its imports follow extension-source-layout's “A grouping directory this change adds has a stated rule”. |
| `extensions/jefferson/components/variables/model.ts` | `$provider` and `$model`: text and the instant each reads. |
| `extensions/jefferson/components/variables/thinking.ts` | `$thinking`: text, the level's colour as its foreground, and the instant. |
| `extensions/jefferson/components/variables/context.ts` | `$contextTokens`, `$contextWindow`, `$contextPercent`: text, numbers, instants. |
| `extensions/jefferson/components/variables/tokens.ts` | `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens`, `$totalTokens`: text, numbers, instants. |
| `extensions/jefferson/components/variables/cost.ts` | `$cost`: text, number and instant. |
| `extensions/jefferson/components/variables/session.ts` | `$sessionName`: text and instant. |
| `extensions/jefferson/components/variables/path.ts` | `$path` and its three forms, `base` (the bare value), `absolute` and `relative`: text and instant. |
| `extensions/jefferson/components/variables/branch.ts` | `$branch`: text and instant. |
| `extensions/jefferson/components/variables/status.ts` | `$status`: text and instant. |
| `extensions/jefferson/components/variables/notice.ts` | The composed `$notice`: its `select`, its `values`, its one default text per kind, the `warning` foreground `components/instruments/notice.ts`'s `variableFg` gave it, and the instant. |
| `extensions/jefferson/components/variables/compact-count.ts` | The count formatter `context.ts` and `tokens.ts` share, moved from `components/instruments/`. |
| `tests/clock.ts` | `clock()`, moved verbatim from `tests/session-data-store.test.ts:109-148` and exported. 3.6 creates it, and `tests/session-data-store.test.ts` and `tests/footer-setup.test.ts` both import it. |
| `tests/footer-setup.test.ts` | The commit wiring: `installFooter` over a real store with an injected `now` and a recording `schedule`, both from `tests/clock.ts`, asserting one callback at 5000 ms, one repaint when it fires, and none after the piece hid. It also holds 1.2's two cases, 'A value present when the session starts' and 'A pulled value read again unchanged' (3.6). |
| `tests/hidden-edges.ts` | The test helper `within` and `resolveHidden` (3.4): `within(ms, module, fn, arg)` runs `fn(arg)` from `module` in a worker thread and rejects with "did not return within `<ms>` ms" when the wall clock passes `ms`, the guard readiness/RDY-10 measured; `resolveHidden(format)` takes its lookup from `tests/lookup.ts`'s `lookupWith()`, parses `format`, resolves it at width 20 with readings that hold no notice, and returns the text. |
| `tests/lookup.ts` | The suite's two lookups (codebase/CB3-1). `answering(table)` answers each own key of `table` (`Object.hasOwn`) with its entry and any other name `{ kind: "unknown" }`; it is the parse's own cases' input, because their subject is how the parse reads each of the three answers (2.5). `lookupWith(jefferson = {}, providers = {})` builds `createRegistry()`, accepts `"jefferson"` with `{ ...SHIPPED.variables, ...jefferson }` and `SHIPPED.instruments`, then each provider's set with no declarations, and returns `name => registry.variable(name)`; it is the lookup every case that renders a variable reads (2.8). |
| `tests/fixtures/sample-provider/spelling.mts` | The extension-name type check's proof: two unspellable names behind `@ts-expect-error` and one that compiles. |

### Modify

| Path | What changes and why |
|---|---|
| `extensions/jefferson/instrument-contract.ts` | The published types: `Registration`, `ProvidedDeclaration`, `VariableDeclaration`, `ContractVariable`, `ComposedSet`, `SpelledExtension`. `ContractDeclaration` and `ComposedFormat` go. Types only. |
| `extensions/jefferson/format.ts` | The language: one name grammar, `$bar(name)` and `$timed(name, seconds)`, a lookup taken as a parameter, forms and colour and composed set read from the variable, one inspector over an instrument's formats, the three-way namespaced answer, and a resolution returning `{ text, expiries }` with the hidden piece's rules. |
| `extensions/jefferson/thresholds.ts` | The bar's number into a state: `stateAt` takes the normalised number, and its own `?? 0` and negative-reading rule move to the normaliser (design D7). |
| `extensions/jefferson/configuration.ts` | The read: definitions built before anything resolves, parse before the key check, the derived key policy, the retired `seconds`, the notice gate from the parsed formats, `expireAt` and `noticeNamed` handed to the binding, the late-bind hook, and the one provider-dependent check. |
| `extensions/jefferson/registration.ts` | The registry: one variable set per extension, instruments and watches keyed by extension and full name, one lookup over every accepted set, `hasRegistration`, the commit order inside `accept`, and `watchExtension`. |
| `extensions/jefferson/registration-listener.ts` | The boundary: the registration's new shape, the copy tables, the retired members, the unspellable names, the second registration carrying variables, and the registration's own checks. `OwnRegistration` gains `variables`, `AcceptedRegistration` (`:35`) gains `variables`, and both `accept` calls (`:356`, `:377`) pass it (2.8). |
| `extensions/jefferson/footer-setup.ts` | The one place a footer render begins and ends: `render` calls the store's `rendered()` after `footer.render(width)` returns, never in a `finally`. |
| `extensions/jefferson/startup.ts` | The composition root: posts Jefferson's payload, supplies the clock, `repaint`, `expireAt`, `rendered` and `noticeNamed` late-bound, prints the namespace warning, and requests the repaint a late registration needs. Its `:136` drops `noticeGate`, and `:141` and `:144` stop reading `noticeSeconds` and pass `configuration.namesNotice` to `feedSessionData`. Its `ConfigurationSource` literal supplies `variable` (2.10) and `watchExtension` (4.5), as the `tests/configuration-source.ts` row states. |
| `extensions/jefferson/shipped.ts` | Jefferson's payload: `SHIPPED`'s declarations plus the assembled shared set, exported as what startup posts. `NOTICE_GATE` (`:26`) is deleted in 3.9. |
| `extensions/jefferson/components/instruments/instrument.ts` | The internal declaration: a name, a default format, a default label, the keys it offers and `fills`. The retired members leave it: `variables`, `variableForms`, `variableFg` and `composed` in 2.2, `bar` in 2.17 and `shownUntil` (`:41`) in 3.7. `VariableForm` and `ComposedFormat` are deleted in 2.2, and `OFFERED_OPTIONS` is created in 5.3. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | The seam: bind against the lookup, find the instrument's one bar variable from the inspector, normalise once per sample, adapt a provided declaration and a registration's variable set in two adapters, `adaptProvidedDeclaration` and `adaptProvidedVariables` (2.9), wrap the instruments whose list holds a provider's variable, tell the resolution which segment is the label, forward each instant to `expireAt`, and scope `containProvided` to the instrument's namespaces. `formats-without-composed` (`:97`, `:211`) retires in 2.4 and `option-without-bar` (`:96`, `:206`) in 2.17. |
| `extensions/jefferson/components/instruments/model.ts` | Declaration only: name, default format, default label. Its resolvers, forms and colour move to `components/variables/model.ts`. |
| `extensions/jefferson/components/instruments/thinking.ts` | Declaration only; its resolver and colour move to `components/variables/thinking.ts`. |
| `extensions/jefferson/components/instruments/context.ts` | Declaration only; its resolvers and numbers move to `components/variables/context.ts`. |
| `extensions/jefferson/components/instruments/tokens.ts` | Declaration only; its resolvers and numbers move to `components/variables/tokens.ts`. |
| `extensions/jefferson/components/instruments/cost.ts` | Declaration only; its resolver moves to `components/variables/cost.ts`. |
| `extensions/jefferson/components/instruments/session.ts` | Declaration only; its resolver moves to `components/variables/session.ts`. |
| `extensions/jefferson/components/instruments/path.ts` | Declaration only; its resolver and forms move to `components/variables/path.ts`. |
| `extensions/jefferson/components/instruments/branch.ts` | Declaration only; its resolver moves to `components/variables/branch.ts`. |
| `extensions/jefferson/components/instruments/status.ts` | Declaration only; its resolver moves to `components/variables/status.ts`. |
| `extensions/jefferson/components/instruments/notice.ts` | Declaration only: its kind texts and value names move to `components/variables/notice.ts`, its default format becomes `$timed(notice, 10)` with no `seconds`, and its `shownUntil` member (`:41`) goes. `variableFg` (`:38`) is not deleted: it moves to `components/variables/notice.ts` as `$notice`'s `foreground` in 2.2. `NOTICE_SECONDS` (`:6`) is deleted in 3.7. |
| `extensions/jefferson/components/instruments/blank.ts` | Keeps its name, placeholder format and `fills`; the retired `variables` member leaves it. |
| `extensions/jefferson/components/visuals/bar.ts` | The bar: one normaliser (`NaN` and non-numbers to 0, below 0 to 0, above 100 to 100) and the drawing, which never sees `NaN`. Imports nothing of this package. |
| `extensions/jefferson/components/visuals/timed.ts` | The timed piece: `timed(text, changedAt, seconds, sampledAt)` and `expiresAt(changedAt, seconds)`. Holds no time and imports nothing. |
| `extensions/jefferson/data/session-data-store.ts` | One last-change instant per reading, stamped at creation, at a push or at the sample that reads a changed pulled value; no stored shown-until instant; `expireAt` and `rendered` collecting and committing the one pending repaint. |
| `extensions/jefferson/data/session-data-feed.ts` | The notice subscriptions open on the gate the read computes or through `openNotice`, and join the feed's one release. `feedSessionData`'s last parameter (`:38`) becomes `namesNotice: boolean`, and its result gains `openNotice`. |
| `tests/format.test.ts` | The name grammar's sentence, the `$bar`/`$timed` grammar, the hidden piece's edges, and `.text` on the resolution's result. Each `Readings` literal gains `instants.notice`, and `:683-687`'s `resolvePlain` case passes the composed set (2.19). Every call the new signatures break is 2.19 (h). |
| `tests/row-renderer.test.ts` | The resolution's `.text` at its `resolveFormat` assertion, the fill answer, and the bar's scenarios. Each `Readings` literal gains `instants.notice` (3.7), and every call the new signatures break is 2.19 (h). |
| `tests/registration.test.ts` | The registry's variable sets and lookup, the arrival's copy, the retired members' sentences, and the boundary's `then`-getter escape. Its `own: { …, instruments: SHIPPED }` literals move to the payload (2.8). |
| `tests/configuration.test.ts` | The document's read: the set's names, the key policy, the notice hook, the custom definitions and the provider-dependent check. Its `registry.accept` call and `Readings` literals move to the payload and the instants (2.8, 3.7), and 2.2 adds 'each of Jefferson's variables counts from the instant of the reading it shows'. |
| `tests/instrument.test.ts` | The shipped declarations, the width 0 against width 200 comparison, and the keys each declaration offers. `shapes` (`:43-55`) and the test that pins the declarations (`:84-92`) are rewritten in 2.2, its `SHIPPED` imports read the payload's `instruments` (2.8), and every call the new signatures break is 2.19 (h). |
| `tests/jefferson.test.ts` | The export pin follows every file and export this change adds, moves or removes, and each task that changes a file's runtime exports edits that file's row (see "Pin rows"). 3.6 adds the case 'a session's timed piece arms one timer from its render and clears it at shutdown' beside `:362`, and 3.9 adds 'A custom instrument names the notice', "A threshold's own format names the notice" and 'a provided instrument that registers after the session starts opens the notice path, and its row shows the notice'. |
| `tests/thresholds.test.ts` | The one normalised number into a state, and A16, A17 and A18 migrated one by one (2.16): A16 keeps its title and loses its `-0.1` line, A17 keeps its title and reads through `percentDrawn`, and A18 is renamed to the negative reading's own outcome. |
| `tests/timed.test.ts` | The timed visual's new inputs and `expiresAt`'s one computation. Its three-argument `timed` calls become `timed(text, changedAt, seconds, sampledAt)` (3.2), and 3.2 writes 'A value that changes restarts the count' here. |
| `tests/notice.test.ts` | Its `compactCount` import follows the move, and its kind-format tests stay green. |
| `tests/session-data-store.test.ts` | The instants, the store's own copy of a pulled reading, `expireAt`, `rendered`'s collect-and-commit, and the still-held expired notice. Its `shownUntil` and `noticeSeconds` assertions (`:151`, `:164`, `:504-628`) become `instants` and `namesNotice` assertions (3.7), and its `clock()` (`:109-148`) moves to `tests/clock.ts`, which it imports (3.6). |
| `tests/session-data-feed.test.ts` | The parsed-formats gate and `openNotice`'s late open, with `:82`, `:90` and `:331-377`'s `noticeSeconds` calls moved to `namesNotice` (3.8), `shownUntil: 10_000` dropped from the notices `:346`, `:352`, `:369` and `:371` compare (3.8), and every call the new signatures break is 2.19 (h). |
| `tests/configuration-source.ts` | The helper's one home for every `ConfigurationSource` member, as readiness/RDY2-7 states: the helper accepts Jefferson's payload as `registry.accept("jefferson", SHIPPED.variables, SHIPPED.instruments)` (2.8) and returns `{ source, registry, reported, expired, notices }`. `expired` is every instant `expireAt` received, in order (3.5); `notices.named` counts `noticeNamed` calls (3.9). `source` adds `variable: name => registry.variable(name)` (2.10), `expireAt: instant => expired.push(instant)` (3.5), `noticeNamed: () => notices.named++` (3.9) and `watchExtension: registry.watchExtension` (4.5). It drops `noticeGate` (`:32`) and the `NOTICE_GATE` import (`:12`) in 3.9. |
| `tests/shipped-instrument.ts` | `shippedInstrument(name)` returns `SHIPPED.instruments.find(declaration => declaration.name === (name.includes(".") ? name : \`jefferson.default.${name}\`))` (2.8). |
| `tests/fixtures/sample-provider/provider.mts` | The new declaration shape, migrated in 2.3, its extension renamed `sample_provider`, the only spelling a format can write (M31, T14). |
| `tests/fixtures/sample-provider/reserved.mts` | The new declaration shape, migrated in 2.3. The packaging step requires its TS2344, the reserved name's. The TS2322 that `jefferson.custom`'s unspellable `.` also gives is not read (`ci.yml:110-117`). |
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
  - Runtime export: `variableKey(extension: string, name: string): string`. It returns the bare name
    for `jefferson` and `<extension>.<name>` for any other extension. Readers: `registration.ts`,
    `shipped.ts`.
  - Types: D3's `InternalVariable`; `Answer`
    (`{ kind: "known"; full: string; variable: InternalVariable } | { kind: "unknown" } | { kind: "pending"; namespace: string }`);
    and `VariableLookup` (`(name: string) => Answer`).
- Each datum file exports one value, `<group>Variables`: `modelVariables`, `thinkingVariables`,
  `contextVariables`, `tokensVariables`, `costVariables`, `sessionVariables`, `pathVariables`,
  `branchVariables`, `statusVariables`, `noticeVariables`. Each is
  `Readonly<Record<string, InternalVariable>>`, keyed by bare name. Reader: `shipped.ts`.
- `components/variables/compact-count.ts`: `compactCount`, unchanged.

### Modified files

- `components/visuals/bar.ts`
  - Exports: `drawBar` and `percentDrawn(reading: unknown): number`, which is D7's normaliser.
  - `drawBar`'s `percent` parameter becomes `number`.
- `components/visuals/timed.ts`: `expiresAt` and `timed` (D11 point 2).
- `format.ts`
  - Exports: `collapse`, `foregroundCheck`, `inspectFormats`, `parseFormat`, `parsePlain`,
    `resolveFormat`, `resolvePlain`, `validateStyle`.
  - `parseFormat(lookup: VariableLookup, format: string, check: ForegroundCheck): Parsed`, with the
    lookup 2.5 hands it (redgreen "Your calls" 3). `Parsed` is exported as
    `{ readonly segments: FormatSegment[]; readonly names: readonly string[]; readonly bar: string | undefined; readonly pending: readonly string[] }`.
    `names` holds every name the format writes, by full name, in order and without repeats: each
    `$name`, and each `$bar(name)` and `$timed(name, seconds)` argument. `bar` is the `$bar(...)`
    argument's full name. `pending` holds each namespace whose answer was pending, in order and
    without repeats. Every key is always present, `bar` included, because `layerThreshold` merges a
    record one level deep (`thresholds.ts:54-61`), so a threshold's `Parsed` that omitted `bar` would
    keep the top level's.
  - `FormatSegment`'s `{ kind: "bar" }` (`format.ts:15`) becomes `{ kind: "bar"; name: string }` in
    2.13, where `name` is the argument's full name. 3.3 adds
    `{ kind: "timed"; name: string; seconds: number; form?: string; modifiers: readonly Modifier[]; colour?: ThemeColor }`,
    which is the variable segment's members plus `seconds`, because a chain after `$timed(...)` reads
    as one written after the variable (CR8-1).
  - `resolveFormat(lookup, segments, style, readings, width, theme, { preResolved?, bar?, labelCount? }): { text: string; expiries: readonly number[] }`
    (redgreen "Your calls" 5). The lookup is 2.5's, and the options are one object in place of
    today's trailing positionals. `expiries` is empty until 3.3 adds the timed segment. In 2.16 `bar`
    becomes `{ number: number; fill: ThemeStyle }`, carrying D7's normalised number. In 3.4
    `labelCount: number` joins, and it is required: the number of leading segments that are the label
    the binding prepended, 0 or 1.
  - `preResolved` is keyed by a variable's full name, the `name` a variable or timed segment carries,
    and a timed segment reads it as a variable segment does. So `$notice` and `$timed(notice, 10)`
    resolve one kind text.
  - `parsePlain(values: readonly string[], kind: string, format: string): FormatSegment[]`
    (redgreen "Your calls" 4), created in 2.5, which moves every plain-mode call to it. `parseFormat`
    takes no plain mode once it does.
  - `resolvePlain(composed: ComposedSet<Readings>, segments: FormatSegment[], readings: Readings): string`
    (the kind text resolved against the set's `values`; D18). It stays exported, at
    `format.ts:244` today, and `instrument-binding.ts:436` and `tests/format.test.ts:8` read it.
  - `inspectFormats(parsed: readonly Parsed[], lookup: VariableLookup)` returns either
    `{ names: readonly string[]; bar: string | undefined; composed: string | undefined }` or
    `{ refused: "second-bar" | "second-composed"; second: string }` (D8).
- `components/instruments/instrument.ts`
  - Exports: `DEFAULT_CELL_TEXT`, `FOUNDATIONAL_OPTIONS`, `OFFERED_OPTIONS`. `OFFERED_OPTIONS` is D8's
    one constant: the foundational keys plus `thresholds`, `fill` and `formats`, and 5.3 creates it.
  - `BAR_OPTIONS` is deleted in 5.3.
  - `InstrumentDeclaration` loses `variables`, `variableForms`, `variableFg` and `composed` in 2.2,
    `bar` in 2.17 and `shownUntil` in 3.7; `VariableForm` and `ComposedFormat` are deleted in 2.2.
- `components/instruments/notice.ts`: `notice` only. `NOTICE_SECONDS` is deleted in 3.7, because the
  ten seconds live only in `$timed(notice, 10)`.
- `shipped.ts`
  - Exports: `FALLBACK` and `SHIPPED`.
  - `SHIPPED` becomes Jefferson's registration payload, `{ extension: "jefferson", variables, instruments }`,
    assembled in 2.8. Its readers, and what each reads:
    - `startup.ts:47` passes `own: SHIPPED`;
    - `tests/configuration-source.ts:23` calls `registry.accept("jefferson", SHIPPED.variables, SHIPPED.instruments)`;
    - `tests/shipped-instrument.ts:6` reads `SHIPPED.instruments` (readiness/RDY2-7);
    - `tests/lookup.ts`'s `lookupWith` reads `SHIPPED.variables` and `SHIPPED.instruments` (2.8), and
      `tests/hidden-edges.ts` takes its lookup from it;
    - `tests/configuration.test.ts:1029` calls `registry.accept("jefferson", SHIPPED.variables, [...SHIPPED.instruments, boom])`;
    - `tests/instrument.test.ts:113` and `:556` read `SHIPPED.instruments`;
    - `tests/registration.test.ts:782` and `:2120` pass `own: SHIPPED`, and `:2122` iterates
      `SHIPPED.instruments`.
  - `NOTICE_GATE` is deleted in 3.9.
- `configuration.ts`
  - Runtime exports are unchanged.
  - `ConfigurationSource` gains `variable: VariableLookup` (2.10), `expireAt(instant: number): void`
    (3.5), `noticeNamed(): void` (3.9) and `watchExtension(extension: string, apply: () => void): void`
    (4.5). It loses `noticeGate` (3.9).
  - `Configuration` loses `noticeSeconds` and gains `namesNotice: boolean` (3.9). It also gains
    `pendingNamespaces: readonly PendingNamespace[]`, where
    `PendingNamespace` is `{ written: string; extension: string }`, declared beside `UnknownName`
    (4.5).
  - `acceptedWarning(path, unknownNames, pendingNamespaces)` composes D13's `namespace-unregistered`
    sentence for each pending namespace, after the unknown-name parts, joined as today (4.5).
- `data/session-data-store.ts`
  - The runtime export is unchanged.
  - `SessionDataStore` gains `expireAt(instant: number): void` and `rendered(): void` (group 1).
  - `Readings` gains `instants` (1.2).
  - The options lose `noticeSeconds`, `Readings.notice` becomes `readonly notice?: Notice`, and
    `Timed` is deleted (3.7).
- `data/session-data-feed.ts`: `feedSessionData`'s last parameter becomes `namesNotice: boolean`, and
  its result gains `openNotice: () => void` (3.8).
- `footer-setup.ts`: `installFooter`'s options gain `rendered: () => void` (3.6).
- `registration.ts`
  - `accept(extension: string, variables: Readonly<Record<string, InternalVariable>> | undefined, declarations: readonly InstrumentDeclaration[]): void`.
    It never refuses (`registration.ts:30-31` stays true). It fixes the extension's set only when the
    extension has none: `variables ?? {}` on its first accepted registration this session, and a later
    registration's `undefined` keeps the held set.
  - `variable(name: string): Answer` and `watchExtension(extension: string, apply: () => void): void`
    are added, and `hasRegistration` is kept.
- `registration-listener.ts`
  - The runtime export is unchanged.
  - `OwnRegistration` gains `variables` (2.8).
  - `AcceptedRegistration` (`:35`) gains `variables` (2.8).
  - The retired-member constant and its `RetiredMember` union are private to the module (2.4).
- `components/instruments/instrument-binding.ts`
  - The runtime export names are unchanged; these signatures change.
  - `instrumentBindings(check: ForegroundCheck, lookup: VariableLookup, configured: ReadonlyMap<string, ConfiguredInstrument> = new Map()): (declaration: InstrumentDeclaration) => BoundInstrument`
    (2.9). From 3.5 it is
    `instrumentBindings(check, lookup, expireAt: (instant: number) => void, configured = new Map())`.
    `configuration.ts:637` and `:709` pass `source.variable` (2.10) and `source.expireAt` (3.5).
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
      the vet judges each variable before it runs (4.3).
  - `BoundInstrument` gains `namespaces: readonly string[]`, and
    `containProvided(instrument, namespaces, record)` takes them (CB-11, 4.4).
- `instrument-contract.ts`: D4 pins it.

### Pin rows

`tests/jefferson.test.ts`'s pin (`:253-279`) compares exact key sets. Outside group 2, a task that adds
or removes a shipped file's runtime export edits that file's row in the same task. Group 2 is one
span, so its rows land together in 2.20, and 6.4 checks every row against this section.

## Scenario proof map

This section is the one home for which case proves which scenario. It has one row per `#### Scenario:`
header in the four deltas, REMOVED blocks skipped. The rows are generated from the deltas, so every
row's `Scenario` cell is a title a delta states.

A row's `Task` names the task whose text writes the case, then the task that turns it green when that
is a different task (`5.1, 5.3`). A task that only migrates a base case's fixture is named alone.
`base` means no task's text names the case's test.

**The file.** A requirement's header row names the one test file its rows' cases sit in. Where the
cases sit in more than one file, every row under it carries a path prefix, for example
`tests/row-renderer.test.ts: The columns come back`. A case proved by a CI step or by inspection names
that step instead.

**Each row is exactly one of three kinds.**

- **(a) A live base test that no task's text names.** The Task cell is `base`, and the Test cell is
`base: <title>`: the title of the live `test(...)` that holds the proving assertion, in the row's file.
Where the proof is an assertion inside a broader test, the cell names that test. Where one test proves
several scenarios, each row repeats its title. 2.19's lettered migrations may still touch the test.
- **(b) A live base test a task changes.** The Task cell names that task, and that task's text quotes
the test's title or names its file. The Test cell is the live title, with no `base:` prefix.
  - A task that renames a test writes "rename the test '<old>' to '<new>' (`<file>:<lines>`)", and the
    row carries the new title.
  - A task that deletes a test writes "delete the test '<title>' (`<file>:<lines>`)", and no row may
    cite it.
- **(c) A case this change writes.** The Task cell names the writing task, then the task that turns it
green when that differs. The Test cell is the scenario's title, prefixed by its redgreen label only
where `redgreen-derek.md` records that label for that scenario. The writing task's text quotes the
title, or bolds the label, with the case's input and expected output. The Test cell is the bare title,
never in quotes.

A base scenario that no live test proves is kind (c).

**One title, two scenarios, one file.** Where two scenarios share a title in one file, each test title
is the scenario title followed by the instrument in parentheses, quoted in the writing task. The 'A
retired name' rows of 'The tokens instrument' and 'The session instrument' are the case today.

**The check.** This script, run from the repository root, must print nothing before the plan returns
to review. It reads only this file and `tests/*.ts`.

```python
#!/usr/bin/env python3
"""Proof-map check for openspec/changes/custom-instruments/tasks.md. Run from the repository root.
Prints one line per miss and exits 1 if any; prints nothing and exits 0 when the map is clean."""
import re, sys, glob
tasks = open("openspec/changes/custom-instruments/tasks.md").read()
body = {m.group(1): m.group(2) for m in re.finditer(r"^- \[ \] (\d+\.\d+) (.*)$", tasks, re.M)}
mp = tasks.split("## Scenario proof map", 1)[1].split("\n## 1.", 1)[0]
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
        continue
    if not ids: misses.append(f"{where}: no Task"); continue
    if based: misses.append(f"{where}: Task {task} names a task, so the Test cell takes no base: prefix")
    text = body.get(ids[0], "")
    quoted = lambda t: any(q + t + r in text for q, r in QUOTES)
    if live:                                            # a base test the named task changes
        if not (quoted(title) or f"`{f}`" in text):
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

6.2's walk stays as written: at 6.2 every Test cell must be a live title.

### statusline

| Scenario | Task | Test |
|---|---|---|
| **The thinking level's colour follows the variable** | 2.11 | `tests/configuration.test.ts` |
| The level changes | base | base: tests/instrument.test.ts: model and thinking default formats render their declared text |
| Every level has its color | base | base: tests/instrument.test.ts: every thinking level renders its level text in that level's own thinking foreground |
| The theme changes | base | base: the level's token resolves against the theme passed to each render |
| A configured foreground | base | base: a configured foreground does not beat the level's color |
| A configured background and attributes | base | base: a configured background and boolean attributes survive on the level |
| Text outside the level | base | base: only the level segment is recolored |
| A level outside the seven | base | base: a level outside the seven keeps the instrument's own style |
| A colour in the format | base | base: tests/instrument.test.ts: the thinking level's own colour holds until the format names one |
| The level's colour in a custom instrument | 2.11 | The level's colour in a custom instrument |
| The card's instrument | 2.11 | The card's instrument |
| **A variable is shared, and any instrument may name it** | 2.11 | `tests/configuration.test.ts` |
| One datum, three instruments | 2.11 | One datum, three instruments |
| Another provider's variable | 2.10 | Another provider's variable |
| An instrument's own variables | 2.1, 2.2 | An instrument's own variables |
| **A variable's name carries at most one namespace** | 2.5 | `tests/format.test.ts` |
| A full stop after a name | 2.5 | A full stop after a name |
| An escaped dot | 2.5 | An escaped dot |
| A dot and a name after it | 4.1 | tests/configuration.test.ts: A dot and a name after it |
| Two levels | 2.5 | Two levels |
| A name under Jefferson's | 2.5 | A name under Jefferson's |
| The name run reads past the dot | 2.5 | The name run reads past the dot |
| **Jefferson's variables are the bare names** | 2.5 | `tests/configuration.test.ts` |
| A retired name | 2.1 | S1a A retired name |
| One shared name for one datum | 2.11, 2.12 | One shared name for one datum |
| A name an instrument used to own | 2.1 | A name an instrument used to own |
| A notice kind's own values stay local | 2.1 | A notice kind's own values stay local |
| A name with two meanings | 2.1 | A name with two meanings |
| **Nine of Jefferson's variables carry a number** | 2.13 | `tests/configuration.test.ts` |
| A bar of a cost | 2.13 | A bar of a cost |
| **$bar names the variable it draws** | 2.13 | `tests/format.test.ts` |
| A bar of a percentage | base | base: bar-only formats fill their cell with clamped and floored pressure |
| A bare bar | 2.13 | S4a A bare bar |
| An empty argument | 2.13 | An empty argument |
| An unclosed argument | 2.13 | An unclosed argument |
| A space inside the argument | 2.13 | A space inside the argument |
| Two arguments | 2.13 | Two arguments |
| An escaped bar | 2.13 | An escaped bar |
| A provider's variable inside the bar | 4.1 | tests/configuration.test.ts: A provider's variable inside the bar |
| A bar of a count | 2.13 | A bar of a count |
| A modifier on a bar | 2.13 | A modifier on a bar |
| **A bar of a value that is no number draws empty** | 2.14 | `tests/format.test.ts` |
| A bar of a value that is no number | 2.13, 2.16 | tests/configuration.test.ts: A bar of a value that is no number |
| A number the store holds | 2.14 | bar-only formats fill their cell with clamped and floored pressure |
| A number above 100 | 2.16 | S5c A number above 100 |
| A number below 0 | 2.16 | S5a A number below 0 |
| A NaN reading | 2.16 | S5b A NaN reading |
| A null reading with a known text | 2.14 | a null estimate draws an entirely dim track beside the unknown estimate |
| **A bar's name is the one its thresholds watch** | 2.16 | `tests/format.test.ts` |
| A custom instrument's thresholds | 5.1, 5.3 | tests/configuration.test.ts: A custom instrument's thresholds |
| A threshold whose own format draws the bar | 2.16 | A threshold whose own format draws the bar |
| A bar with no list written | 2.16 | the default thresholds replace only the foreground, from seventy and from ninety |
| Two distinct bar arguments across states | 2.16 | Two distinct bar arguments across states |
| A top level with no bar and a threshold that draws one | base | base: tests/instrument.test.ts: A48 a threshold's format decides whether the instrument fills, at any width |
| **An instrument takes thresholds and fill only when a format draws a bar** | 5.3 | `tests/configuration.test.ts` |
| Thresholds with no bar | 5.1, 5.3 | S7b Thresholds with no bar |
| **$timed names the variable it shows and for how long** | 3.3 | `tests/format.test.ts` |
| The shape the language accepts | 3.3 | S6a The shape the language accepts |
| A bare visual | 3.3 | A bare visual |
| No arguments | 3.3 | No arguments |
| No closing parenthesis | 3.3 | No closing parenthesis |
| A space before the comma | 3.3 | A space before the comma |
| No space after the comma | 3.3 | No space after the comma |
| A second argument | 3.3 | A second argument |
| Seconds outside the bounds | 3.3 | Seconds outside the bounds |
| A leading zero | 3.3 | A leading zero |
| A name no variable has | 3.3 | A name no variable has |
| A provider's variable timed | 3.3 | A provider's variable timed |
| A chain after it | 3.3 | A chain after it |
| A form after it | 3.3 | A form after it |
| In a notice kind's text | 3.3 | In a notice kind's text |
| **A hidden piece takes nothing with it** | 3.4 | `tests/format.test.ts` |
| The rest of the format and the label stay | 3.4 | The rest of the format and the label stay |
| The label of a format whose only content hid | 3.4 | The label of a format whose only content hid |
| A known empty value keeps the label | 3.4 | S6d A known empty value keeps the label |
| A shown piece before its time | 3.4 | A shown piece before its time |
| The columns come back | 3.4 | tests/row-renderer.test.ts: The columns come back |
| A hidden piece at the front | 3.4 | A hidden piece at the front |
| A hidden piece between two that show | 3.4 | A hidden piece between two that show |
| **A document defines a custom instrument** | 2.11 | `tests/configuration.test.ts` |
| The card's instrument | 2.11 | The card's instrument |
| A definition with no format | 2.11 | S8a A definition with no format |
| One definition, two rows | 2.11, 2.12 | One definition, two rows |
| A name a shipped instrument has | 2.12 | A name a shipped instrument has |
| A dotted key | 2.12 | A dotted key |
| Both spellings of one definition | 2.11, 2.12 | Both spellings of one definition |
| One definition, one configuration | 2.11, 2.12 | One definition, one configuration |
| **A custom instrument's definition does not outlive the read** | 2.12 | `tests/configuration.test.ts` |
| A definition does not outlive its document | 2.11 | S8b A definition does not outlive its document |
| **formats belongs to the instrument whose formats name a composed variable** | 5.3 | `tests/configuration.test.ts` |
| A custom instrument words its own notice kinds | 5.1, 5.3 | A custom instrument words its own notice kinds |
| formats on an instrument with no composed variable | 5.1, 5.3 | S7a formats on an instrument with no composed variable |
| A written format that drops the default's composed variable | 5.1, 5.3 | A written format that drops the default's composed variable |
| A provided instrument's formats over Jefferson's variables | 5.4 | A provided instrument's formats over Jefferson's variables |
| **A provider's variable is checked when both are in hand** | 4.5 | `tests/configuration.test.ts` |
| The extension registered before the read | 4.5 | The extension registered before the read |
| The extension not yet registered | 4.1 | The extension not yet registered |
| The extension registers later | 4.1 | The extension registers later |
| Still unregistered at startup | 4.1 | tests/registration.test.ts: Still unregistered at startup |
| The extension's registration is refused | 4.1 | The extension's registration is refused |
| A fault that needs no provider | base | base: tests/configuration.test.ts: A3 Jefferson's own instrument still rejects the document |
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
| **The model instrument** | 2.19 | `tests/instrument.test.ts` |
| The model changes | base | base: tests/jefferson.test.ts: a model selection push changes the line and requests one repaint |
| A session is restored | base | base: tests/jefferson.test.ts: a ${reason} session renders the model and thinking level it was seeded with |
| A model the host has not supplied | base | base: an unknown model datum blanks the declaration only when its format names it |
| A format that names one datum | base | base: each declaration reads only the datums its variables display |
| **The thinking instrument** | 2.19 | `tests/instrument.test.ts` |
| The default thinking cell | base | base: every shipped default parses and renders its declared text |
| The thinking level changes | base | base: model and thinking default formats render their declared text |
| A configured label | base | base: tests/configuration.test.ts: a configured label replaces the default label |
| A session is restored | base | base: tests/jefferson.test.ts: the thinking cell follows the host through the label path |
| A level the host has not supplied | base | base: unknown thinking renders nothing and never invents off |
| **The path instrument** | 2.19 | `tests/instrument.test.ts` |
| The session's directory | base | base: path renders only the basename including trailing-separator and root boundaries |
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
| The bar's number beside the text | base | base: every shipped default parses and renders its declared text |
| **The tokens instrument** | 2.19 | `tests/instrument.test.ts` |
| A session's totals | base | base: token variables use the four totals fields and cost uses the same totals |
| What `$totalTokens` adds | base | base: token variables use the four totals fields and cost uses the same totals |
| The categories the host counts | base | base: tests/session-data-store.test.ts: totals scan the whole getEntries array across all four host categories, never totalTokens |
| A fresh session | base | base: token variables use the four totals fields and cost uses the same totals |
| A retired name | 2.1 | tests/configuration.test.ts: A retired name (tokens) |
| **The cost instrument** | 2.19 | `tests/instrument.test.ts` |
| A session with cost | base | base: token variables use the four totals fields and cost uses the same totals |
| A fresh session | base | base: token variables use the four totals fields and cost uses the same totals |
| Cost and tokens in one render | base | base: a footer's bound cost and tokens read one identical totals object from one store scan |
| **The branch instrument** | 2.19 | `tests/instrument.test.ts` |
| A named branch | base | base: branch reads only the branch, and renders the text the host reported |
| A detached HEAD | base | base: branch reads only the branch, and renders the text the host reported |
| Not a repository | base | base: branch reads only the branch, and renders the text the host reported |
| **The status instrument** | 2.19 | `tests/instrument.test.ts` |
| Several statuses | base | base: status orders by key, collapses whitespace, drops what is left empty and joins by one space |
| A status with a newline | base | base: status orders by key, collapses whitespace, drops what is left empty and joins by one space |
| No statuses | base | base: status orders by key, collapses whitespace, drops what is left empty and joins by one space |
| A status that collapses to nothing | base | base: status orders by key, collapses whitespace, drops what is left empty and joins by one space |
| **The session instrument** | 2.19 | `tests/instrument.test.ts` |
| A named session | base | base: session reads only the name, and renders nothing for an unnamed session |
| An unnamed session | base | base: session reads only the name, and renders nothing for an unnamed session |
| A cleared name | base | base: session reads only the name, and renders nothing for an unnamed session |
| A retired name | 2.1 | tests/configuration.test.ts: A retired name (session) |
| **The notice instrument** | 3.7 | `tests/instrument.test.ts` |
| The default notice cell | 3.7 | the notice instrument shows its text until its instant and nothing after it |
| No notice to show | 3.7 | the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| The same text at any width | 3.7 | the notice's default text is its kind's, in the warning colour, and nothing shows without a notice |
| A cell narrower than the notice | 3.7 | tests/row-renderer.test.ts: the notice cell's text sits at its alignment |
| A notice beside a fill cell | 3.7 | tests/row-renderer.test.ts: a fill cell gives up the notice's columns and takes them back when its instant passes |
| A document's own visible time | 3.7 | tests/configuration.test.ts: A document's own visible time |
| The retired option | 3.7 | tests/configuration.test.ts: The retired option |
| A custom instrument naming the notice | 3.3 | tests/configuration.test.ts: A custom instrument naming the notice |
| A custom instrument alone hides the notice | 3.9 | tests/configuration.test.ts: A custom instrument alone hides the notice |
| Two instruments hide the notice in one render | 3.7 | tests/configuration.test.ts: Two instruments hide the notice in one render |
| A notice format with no timed piece | 3.7 | tests/configuration.test.ts: A notice format with no timed piece |
| **A timed visual shows and hides a datum** | 3.2 | `tests/timed.test.ts` |
| Before the instant | 3.2 | the timed visual shows its text while the render's instant is before the datum's |
| At the instant | 3.2 | the timed visual hands out nothing at the instant and after it |
| An instant the reading does not carry | 3.2 | a missing instant on either side hides the text |
| A value that changes restarts the count | 3.2 | A value that changes restarts the count |
| The instrument mixes it in | 3.7 | tests/instrument.test.ts: the notice instrument shows its text until its instant and nothing after it |
| The visual imports nothing | base | base: tests/jefferson.test.ts: A60 a visual and the threshold reader import nothing of this package |
| **An instrument is declared once, and every reader reads that declaration** | 2.1 | `tests/configuration.test.ts` |
| Adding an instrument | 2.2 | tests/instrument.test.ts: the eleven shipped declarations own their names, defaults and foundational options |
| A name carried in two places | 2.1 | tests/configuration.test.ts: A8 both spellings in one block reject the document, quoting both keys |
| **An instrument's format is plain text and variables** | 2.5 | `tests/format.test.ts` |
| Literal text among variables | base | base: whitespace inside a format is kept and the trim stops at a variable or at the bar |
| A number the format does not format | base | base: tests/instrument.test.ts: percent and cost variables arrive already formatted without a subscription annotation |
| A literal dollar sign | base | base: an escaped dollar is literal text, not a variable |
| Brackets are text | base | base: brackets and parentheses are literal text rather than groups |
| Markdown is text | base | base: Markdown characters in formats and values remain literal |
| A variable the instrument does not declare | 2.5 | an unknown variable rejects naming the instrument and variable |
| A pipe no name follows | base | base: a pipe no name follows is literal text |
| A literal pipe beside a name | base | base: a pipe followed by a dollar, a pipe or punctuation stays literal |
| A backslash before a letter | base | base: a backslash ends a name run, so the name is the value and the escaped character is literal |
| A backslash before any other character | base | base: a backslash yields any character, a space included |
| A backslash with nothing after it | base | base: the special characters keep the escape ADR 0003 gave them, and a trailing backslash stays itself |
| Space at the front or back of a format | base | base: a format with whitespace at either edge renders as if it had none |
| Control characters at the edge of a format | base | base: control characters collapse per character in literals and substituted values |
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
| A dot after a modifier | base | base: a pipe followed by a dollar, a pipe or punctuation stays literal |
| A name carried in two places | 2.1 | tests/configuration.test.ts: A8 both spellings in one block reject the document, quoting both keys |
| A modifier with nothing before it | base | base: a modifier with nothing before it rejects naming the instrument and the modifier |
| A modifier on the width-taking variable | 2.13 | a modifier on the bar rejects naming the bar and the modifier |
| **An unknown modifier rejects the document when it is read** | 6.1 | `tests/format.test.ts` |
| A modifier the extension does not implement | base | base: a name neither a modifier nor a colour rejects, naming the theme and the name |
| Nothing renders before the rejection | base | base: tests/configuration.test.ts: A3 Jefferson's own instrument still rejects the document |
| **A foreground colour of the theme is a modifier** | 2.5 | `tests/format.test.ts` |
| A colour on a variable | base | base: a colour on a variable draws that value in the theme's colour and nothing else changes |
| A colour on literal text | base | base: a colour on literal text takes the non-whitespace run before it |
| A colour after a form | base | base: a colour after a form draws the form in the theme's colour |
| A form named like a colour | base | base: a form named like a colour wins directly after its variable |
| That name after another modifier | base | base: that name after another modifier is the colour, not the form |
| A colour and an attribute on one piece | base | base: a colour and an attribute on one piece render alike in either order |
| A background colour | base | base: a background colour's name is refused, naming it, because only a foreground colour is a modifier |
| A name the theme does not have | base | base: a misspelt colour is refused, naming the misspelling |
| A provided instrument's format names a colour the theme does not have | 2.9 | tests/registration.test.ts: C2 a default format naming a name the theme lacks is refused whole, alike in both orders |
| dim is the attribute | base | base: dim keeps its meaning where the theme carries a dim colour too |
| **The colour a format names is the strongest colour** | 2.2 | `tests/format.test.ts` |
| Two colours on one piece | base | base: two colours on one piece apply in the order written, so the later wins |
| A colour over the style | base | base: a colour beats the style's foreground while literal text keeps it |
| A label keeps the style | base | base: tests/instrument.test.ts: a label keeps the style while the value takes the format's colour |
| A colour function the format covers | 2.9 | tests/registration.test.ts: A colour function the format covers is never asked, so its throw warns nothing |
| **$bar takes the width the rest of the format leaves** | 2.15 | `tests/format.test.ts` |
| A bar in a cell with room | base | base: bar takes the fourteen columns left by six columns of prose |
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
| A timed piece whose variable is unknown | 3.4 | tests/format.test.ts: A timed piece whose variable is unknown |
| A known variable that carries no number | base | base: tests/instrument.test.ts: a $bar-only context renders nothing with no usage, and an unfilled track for a null estimate |
| **A threshold compares the bar's own reading** | 2.16 | `tests/thresholds.test.ts` |
| An unknown percentage | 2.16 | A17 an unknown reading counts as 0, and the top level stays in force otherwise |
| A reading between two printed values | base | base: A15 the state is the highest activeAt at or below the reading, its own number included |
| A negative reading | 2.16 | A18 a negative reading draws as 0, so the state at 0 is in force |
| A count of zero with nothing to fill | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| A state at 0 that drops the bar | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| A state at 0 that names the bar | base | base: tests/configuration.test.ts: A34 a state at 0 decides whether the bar blanks, and a null reading draws a dim track |
| **An instrument's configuration lives in the extension's own document** | 6.1 | `tests/configuration.test.ts` |
| An instrument configured once | base | base: a configured name binds once across cells and rows while unconfigured names keep defaults |
| An instrument the document does not configure | base | base: a configured name binds once across cells and rows while unconfigured names keep defaults |
| Configuration and no rows | base | base: the instruments section alone configures the default row |
| A name the extension does not implement | base | base: an unknown name warns by its row, and its cell renders blank |
| A name the block and a row both name | base | base: a name a row and the block both name is reported by its row alone |
| An option the instrument does not declare | base | base: the declaration option-key guard names misspellings and the declined width option |
| Both spellings of one instrument | base | base: A8 both spellings in one block reject the document, quoting both keys |
| A trusted project's document | base | base: trusted project instruments replace the agent document whole and untrusted instruments are ignored |
| **A bare name means the default instrument of that name** | 2.12 | `tests/configuration.test.ts` |
| A bare name in a row | 3.7 | A8 a bare name and jefferson.default.* name one instrument, with one configuration |
| A bare name the document defines | 2.11 | A bare name the document defines |
| A bare name in the instruments block | 3.7 | A8 a bare name and jefferson.default.* name one instrument, with one configuration |
| One instrument in two spellings, two rows | 3.7 | A8 a bare name and jefferson.default.* name one instrument, with one configuration |
| No shorthand for a provided instrument | base | base: A8 a bare name does not reach a provided instrument |
| **An entry names the instrument its cell renders** | 4.1 | `tests/configuration.test.ts` |
| A row that names its instruments | base | base: a row list is both the count and the placement, in order |
| An instrument the extension does not implement | base | base: an unknown name warns by its row, and its cell renders blank |
| One unknown name in two rows | base | base: one unknown name in two rows is reported once for each row, in row order |
| One unknown name twice in one row | base | base: one unknown name twice in one row is reported once |
| One configuration, two cells holding it | base | base: a configured name binds once across cells and rows while unconfigured names keep defaults |
| A name that registers during the session | 4.1 | tests/registration.test.ts: A4 a late registration reaches its entry, with its width behaviour |
| A name the document defines | 2.11 | A name the document defines |
| **The default thresholds are 70 and 90** | 2.19 | `tests/row-renderer.test.ts` |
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
| **The bar is read only when its reading can change what renders** | 2.16 | `tests/row-renderer.test.ts` |
| A bar never read for a format without one | base | base: tests/instrument.test.ts: A55 the bar is never read when no state can change what the format renders |
| A threshold changes a key other than fill | base | base: tests/instrument.test.ts: A55 the bar is never read when no state can change what the format renders |
| A format that draws the bar | 2.16 | tests/configuration.test.ts: A23 a threshold's format and fill are in force at its percentage, and the top level's below it |
| A format that leaves the bar out | base | base: tests/instrument.test.ts: A55 the bar is never read when no state can change what the format renders |
| A list that changes only the fill | base | base: tests/instrument.test.ts: A55 the bar is never read when no state can change what the format renders |
| **A registration naming an option Jefferson cannot honour is refused** | 4.3 | `tests/registration.test.ts` |
| An option outside the accepted set | 4.3 | A2 every registration refusal part is exact |
| An option named without a bar | 2.17 | A40 a registration naming an option without a bar is accepted |
| **A provided instrument takes only the options Jefferson implements** | 5.1 | `tests/configuration.test.ts` |
| An option a provided instrument does not take | base | base: tests/registration.test.ts: A46 a threshold takes only the keys its declaration lists, and a refused key names itself |
| A provided instrument's formats | 5.4 | A provided instrument's formats |
| A provided instrument's thresholds | base | base: tests/registration.test.ts: A37 a provided instrument's threshold fill colours its bar from that percentage |
| A provider that names thresholds alone | base | base: tests/registration.test.ts: A38 a provider that names thresholds alone applies a label and no default colour |
| A provider that names fill alone | base | base: tests/registration.test.ts: A39 a provider that names fill alone takes it below the defaults |
| A provider that names neither | base | base: tests/registration.test.ts: A46 a threshold takes only the keys its declaration lists, and a refused key names itself |
| A provided instrument without a bar | base | base: tests/registration.test.ts: A46 a provided declaration without a bar refuses a thresholds list, beside a sibling |
| **Each honoured state is bound as an instrument is** | 2.19 | `tests/row-renderer.test.ts` |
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
| No mutation written here | base | base: no modifier and no configured style makes no style call |
| The dependency pi installs | base | base: every shipped modifier name parses |
| **An instrument's label is placed in front of its format** | 3.4 | `tests/configuration.test.ts` |
| A label with no trailing whitespace gets a gap | base | base: a label with no trailing whitespace gets a one-column gap before its content |
| A label in front of a configured format | base | base: a configured label is placed in front of a configured format and a default format |
| Every instrument that has a label gets the gap | base | base: every instrument that has a label gets the gap |
| A label that ends in a space gets one gap | base | base: a label that ends in whitespace or in a control character gets one gap, never two |
| The default thinking label keeps its text | base | base: each of the five shipped default labels renders in front of its default format |
| A label that ends in a control character | base | base: a label that ends in whitespace or in a control character gets one gap, never two |
| An empty label replaces the default label | base | base: a configured label replaces the default label |
| A whitespace-only label replaces the default label | base | base: a label that is empty after the trim shows no label and no gap |
| A label in front of the default format | base | base: a shipped default label precedes a configured format |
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
| **A width-taking bar stays accounted for in a row's geometry** | 2.15 | `tests/row-renderer.test.ts` |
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
| A joint beside an absorbing cell at the margin | base | base: the joint gives way before content: both right-aligned |
| The joints collapse together | base | base: the joints collapse together, and path abuts model at the margin |
| The joint collapses before content does | base | base: the joint gives way before content: both right-aligned |
| The terminal is resized | base | base: cell widths are recomputed when the width changes |
| Composition and allocation are the host's | base | base: every column is allocated, at any width, with the composition the host's |

### instrument-registration

| Scenario | Task | Test |
|---|---|---|
| **The boundary follows the variable** | 4.4 | `tests/registration.test.ts` |
| A document's own instrument naming a provider's variable | 4.4 | A document's own instrument naming a provider's variable |
| A then getter that throws in a custom instrument | 4.4 | A then getter that throws in a custom instrument |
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
| A later registration without variables | base | base: A2 a second registration adds a field and an instrument |
| A variable name a format cannot spell | 4.3 | A variable name a format cannot spell |
| A form name a format cannot spell | 4.3 | A form name a format cannot spell |
| A provided declaration's members | base | base: A6 every provided member fault part is exact |
| A composed kind text that does not parse | 4.3 | A composed kind text that does not parse |
| A member Jefferson cannot use | 4.3 | A member Jefferson cannot use |
| An option Jefferson does not implement | base | base: A2 every registration refusal part is exact |
| formats without a composed variable | 2.4 | formats without a composed variable |
| A default format that writes its own variable bare | 2.9 | A default format that writes its own variable bare |
| A default format naming another extension's variable | 4.3 | A default format naming another extension's variable |
| **A registration declares the fields Jefferson keeps** | 2.19 | `tests/registration.test.ts` |
| A boolean field | 2.19 | A9 a boolean field reads false as reported, and unknown before the report |
| One field with two types | 2.19 | A2 a different-type redeclaration is refused and the first stays intact |
| Two providers, one field name | 2.19 | A1 two providers' fields of one name are separate |
| A field's value is not a variable's text | 2.19 | A1 a provider variable reads its view |
| One field, two variables | 2.19 | A1 two providers' fields of one name are separate |
| **A provided instrument's name is namespaced to its extension** | | `tests/registration.test.ts` |
| A provided name in a row | base | base: A1 a provided name in a row renders after registration |
| A name of any shape | base | base: A8 a provider's name may be anything outside jefferson. |
| An extension name a format cannot spell | 4.3 | An extension name a format cannot spell |
| A name under Jefferson's | base | base: A8 jefferson.custom.mine stays free |
| A name that only looks like Jefferson's | base | base: A8 isProvidedName treats jeffersonfan.stats as provided |
| A later set of names | base | base: A1 one message registers two instruments |
| A provider's type check | 2.3 | the CI pack step's reserved-fixture check, `pnpm exec tsc -p "$tmp/provider/tsconfig.reserved.json"`, which requires `error TS2344: … a name under jefferson. belongs to Jefferson` |
| An unspellable name in a provider's type check | 2.3 | `tests/fixtures/sample-provider/spelling.mts`, whose two `@ts-expect-error` directives are the red and whose third name compiles |
| **Provider code costs one entry and no more** | | `tests/registration.test.ts` |
| A resolver that throws | 2.9 | A6 a resolver that throws costs only its own entry |
| A resolver that returns a promise | 2.9 | A6 a resolver that returns a rejected promise costs only its own entry |
| A resolver that returns a number | 2.9 | A6 a resolver that returns a number loses only its own text |
| A resolver that returns nothing | 2.9 | A6 a resolver that returns undefined reports no fault |
| A bar that returns text | base | base: A6 every provided member fault part is exact |
| A numeric reading that throws under a drawn bar | base | base: A6 every provided member fault part is exact |
| A numeric reading that throws under a state without the bar | base | base: A6 every provided member fault part is exact |
| A numeric reading that returns null | base | base: A6 every provided member fault part is exact |
| A colour the theme does not have | 2.9 | A6 a provided colour the theme does not have falls back to the cell's style |
| A bar below zero | base | base: A6 a provided bar below zero draws an unfilled track |
| **A faulting bar is unknown, and blanks only a drawn bar** | 2.16 | `tests/registration.test.ts` |
| A throwing bar under a drawn bar | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| A throwing bar counts as 0 | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| A returned non-number | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| A bar that faults where no bar is drawn | base | base: A52 a faulting bar counts as 0, so a state at 0 renders where its format allows |
| **A provider's fault is reported once per session** | 2.9 | `tests/registration.test.ts` |
| A resolver that always throws | 2.9 | A6 a resolver that throws on every render warns once |
| A fault found before startup completes | 2.9 | A2 a fault recorded before resources_discover waits for it |
| **A state is chosen inside a provided instrument's boundary** | 4.4 | `tests/registration.test.ts` |
| A throw that escapes while the state is chosen | 4.4 | A57 a throw that escapes while the state is chosen costs one entry |
| **Jefferson reads both messages tolerantly** | | `tests/registration.test.ts` |
| A key this Jefferson does not know | base | base: A1 a registration with an unknown key still registers |
| A message missing what it must carry | base | base: A2 every registration refusal part is exact |
| A retired member | 2.4 | A retired member |
| A retired member in a later registration | 2.4 | A retired member in a later registration |
| A registration in the old shape | 2.4 | S9b A registration in the old shape |
| **A provider's default format is checked against the theme** | | `tests/registration.test.ts` |
| A default format naming a colour | 2.9 | C1 a provided default format naming a colour registers and renders it, in both orders |
| A default format naming a name the theme does not have | base | base: C2 a default format naming a name the theme lacks is refused whole, alike in both orders |
| A default format that is not a format | base | base: A1 a default format Jefferson cannot parse is refused |
| A default format naming its own variable bare | base | base: A1 a provider variable reads its view |

### session-data-store

| Scenario | Task | Test |
|---|---|---|
| **The notice's subscriptions exist only while a placed format can name `$notice`** | | `tests/jefferson.test.ts` and `tests/configuration.test.ts` |
| No placed format names the notice | base | base: tests/jefferson.test.ts: in TUI mode a session takes exactly the four subscriptions it names |
| A custom instrument names the notice | 3.9 | tests/jefferson.test.ts: A custom instrument names the notice |
| A threshold's own format names the notice | 3.9 | tests/jefferson.test.ts: A threshold's own format names the notice |
| A document the configuration rejects | 3.9 | tests/configuration.test.ts: no notice cell, the default row and a rejected document each take no visible time |
| A held instrument binds later | 4.5 | tests/configuration.test.ts: A held instrument binds later |
| A held instrument that never binds | 4.5 | tests/configuration.test.ts: A held instrument that never binds |
| An unplaced instrument binds later | 3.9 | tests/configuration.test.ts: An unplaced instrument binds later |
| **The store's visible time comes from the format's `$timed`** | | `tests/session-data-store.test.ts` |
| A format's `$timed` number | 3.3 | tests/configuration.test.ts: A format's `$timed` number |
| No `seconds` option | 3.7 | tests/configuration.test.ts: The retired option |
| **A timed datum carries the instant its value last changed** | | `tests/session-data-store.test.ts` |
| The instant passes | 1.1, 1.2 | S10d The instant passes |
| One instant per render | 1.1 | the ten seeded datums and the render's instant, in order, and no notice |
| A value changes | 3.7 | a newer notice replaces the shown one and takes its whole visible time from its own arrival |
| A value present when the session starts | 3.6 | tests/footer-setup.test.ts: A value present when the session starts |
| A pulled value read again unchanged | 3.6 | tests/footer-setup.test.ts: A pulled value read again unchanged |
| One number of a reading changes | 1.1 | context usage is read on every sample even when the scan key does not move |
| A status changed in place | 1.1 | S10a A status changed in place |
| **The store holds the notice a notice instrument shows** | 3.7 | `tests/session-data-store.test.ts` |
| A notice arrives | 3.7 | a completed assistant message's notice is the store's notice datum |
| No notice is showing | 3.7 | a user message, a non-message event and an aborted or errored message take no notice |
| **One notice shows at a time and a newer replaces it** | 3.7 | `tests/session-data-store.test.ts` |
| A newer notice replaces the shown one | 3.7 | a newer notice replaces the shown one and takes its whole visible time from its own arrival |
| The newer notice runs its full time | 3.7 | a newer notice replaces the shown one and takes its whole visible time from its own arrival |
| One message that carries two notices | 3.7 | one message carrying a thinking drop and a miss keeps the miss |
| **The store requests one repaint at a timed datum's instant** | | `tests/session-data-store.test.ts` |
| One repaint at the instant | 1.3 | S11a One repaint at the instant |
| An early fire | 1.3 | S11c An early fire |
| Nothing is asked of the host | 1.3 | a notice's instant requests exactly one repaint, and the store keeps the notice |
| No timed datum, no timer | 1.3 | S11b No timed datum, no timer |
| A sample outside a render keeps the pending repaint | 1.3 | A sample outside a render keeps the pending repaint |
| A timed piece over a datum other than the notice | 3.6, 3.9 | tests/footer-setup.test.ts: A timed piece over a datum other than the notice |

### extension-source-layout

| Scenario | Task | Test |
|---|---|---|
| **The bar has its own file** | | `tests/jefferson.test.ts` |
| Looking for the bar | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| The bar renders as before | 2.13 | tests/format.test.ts: A21 the drawing applies the fill it is handed unchanged, and chooses no colour |
| A user places the bar | base | base: configured formats, styles and a width-taking bar render end to end |
| Looking for the timed visual | 3.2 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| A user places the timed visual | 3.3 | tests/configuration.test.ts: A format's `$timed` number |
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
| Who names the instruments | 2.20 | every shipped file's exported keys are pinned, and registration is the only contribution surface |
| **A grouping directory this change adds has a stated rule** | | `tests/jefferson.test.ts` |
| A new grouping directory | 2.1 | every instrument, row and variable file imports only what its home allows |
| A file in a new grouping directory | 2.1 | every instrument, row and variable file imports only what its home allows |

## 1. The store's last-change instants and its one pending repaint

The store first, because every later group reads the instants and the repaint it now keeps. The store's
old notice members stay in place until group 3, when the timed piece's path stops reading them; the
suite stays green here because nothing else changes.

- [ ] 1.1 **The instants, one per reading.** Write the failing tests in `tests/session-data-store.test.ts`: **S10a** (`running` at 0, then `done` set in the same `Map` at 60 000; the instant is 60 000, and a sample at 61 000 keeps it), **S10b**, 'One number of a reading changes' (the context token count changes at 5 000 and the window does not), **S10c** (a model selection stamps at 100, and a repeat keeps 100), and **S10d** ('The instant passes': the store still holds a notice past its time, with the instant it arrived at). Boundary cases: a reading present at creation, a pushed reading whose value is unchanged, a pulled reading whose value is unchanged, and a reading the host never supplies. Verify: the four tests fail at the base's absent `instants` member, as S10a–S10d record, and pass once the store stamps.
- [ ] 1.2 **The stamps.** Add one last-change instant per reading keyed by the reading's name (design D11's point 1), stamped at creation, at a push whose value differs, and at the sample that first reads a changed pulled value — compared by value, never by identity, against the store's own copy, with the statuses compared key by key. The sample carries each instant beside `sampledAt`, and a disposed store's sample carries every instant as 0, beside its `sampledAt` `undefined`, because a released store holds no reading (D11 point 1). Boundary cases: none beyond 1.1's. Verify: 1.1's four tests pass; no timer reads anything.
- [ ] 1.3 **The one pending repaint.** Write the failing tests for `expireAt` and `rendered`: **S11a** (one `expireAt(5_000)` and then `rendered()` arm one callback 5 000 ms out, and firing it requests one repaint), **S11b** (`rendered()` with nothing collected cancels the pending callback), **S11c** (an early fire re-arms for the time left — one callback at 3 000 — and requests nothing) and **S11d** (the earliest of 9 000 and 5 000 decides, so 5 000 does). Add one case for `expireAt` alone: a store created with an injected `now` and a recording `schedule`, `expireAt(5_000)` called and `rendered()` called with the totals unchanged, `turnEnded()` called between `rendered()` and the fire, then `now` advanced to 5 000 and the recorded callback fired — exactly one repaint is requested. That case is 'A sample outside a render keeps the pending repaint', which no label covers. Boundary cases: nothing collected, a collection followed by a release, and an instant already past. Verify: red at the base's absent `expireAt` and `rendered`, as S11a–S11d record; the `expireAt` case's red is the same absent seam.
- [ ] 1.4 **The collection and the commit.** Implement `expireAt` and `rendered` so the store keeps the earliest instant collected since the last commit and commits it once, at the footer's render's end. `sample()` stamps but never commits. Boundary cases: none beyond 1.3's. Verify: 1.3's five tests pass, including 'A sample outside a render keeps the pending repaint'.
- [ ] 1.5 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. The suite is unchanged from the base except `tests/session-data-store.test.ts`'s new assertions and an `instants` member on the nine `Readings` literals (`tests/configuration.test.ts:28`, `:760`; `tests/format.test.ts:18`, `:649`; `tests/instrument.test.ts:17`, `:26`; `tests/row-renderer.test.ts:36`; `tests/session-data-store.test.ts:12`, `:26`). The key-list assertion (`tests/session-data-store.test.ts:172-175`) gains `instants`, and the `unknown` literal (`:26`) gains the 17 zeros. The `deepEqual` assertions at `:177`, `:353` and `:417` stay as written, once `seed`'s instants are the 0s the fake clock stamps at creation. Boundary cases: none.

## 2. The set's names, the language, the bar and a document's own definitions

The largest group: the set's files, the declarations that stop holding variables, the language that
resolves through a lookup, the registry and read that supply it, the bar's grammar and its one number,
and a document's own definitions. Its tests are the document's own, so they go red at the base and
green here. The timed piece, the provider's faults and the key policy keep their groups and are staged
out of this one.

2.2–2.20 are one span. The declarations, the parse, the registry, the listener, the binding, the
read and the export pin change shape together, so `pnpm typecheck` and the whole suite are green
only from 2.20. Each task's Verify runs its own cases by title
(`node --test --test-name-pattern '<title>' <file>`). A case that needs a later task's code names the
task it passes at.

- [ ] 2.1 **The document's failing tests for the set's names.** Write the failing tests in `tests/configuration.test.ts`: **S1a** (`$level` is rejected with `format names a variable Jefferson does not provide: "$level"`; its red is the base's `names a variable it does not declare`), **S1b** (`$contextPercent $contextWindow` renders `43.2% 200k`; its red is the base rejecting `$contextPercent`), the source-inspection test 'An instrument's own variables' that no shipped declaration carries a variable, and the extension-source-layout import test beside A60 in `tests/jefferson.test.ts`, titled 'every instrument, row and variable file imports only what its home allows': it reads each instrument's file under `components/instruments/` and every file under `components/variables/` and asserts their relative specifiers stay within what 'An instrument file imports', 'A row file imports', 'A file in a new grouping directory' and 'A new grouping directory' allow, and that `components/variables/` holds at least 11 files as A60 guards its own count. Add the three cases the retired names need, each asserting D13's unknown-name sentence for a document the base accepts: 'A retired name (tokens)' for `↑$input ↓$output`, 'A retired name (session)' for `$name`, and 'A name an instrument used to own' for `session` with `$name` and `tokens` with `$input`. Add the two cases with no proof today: 'A notice kind's own values stay local' and 'A name with two meanings'. Add the case readiness/RDY-4 needs: with `taiknr` registered through the helper registry with the one variable `saved`, a document configuring `thinking` with `$thinking $taiknr.nosuch` and placing `thinking` and `path` is accepted, and the row placing `path` renders `Path: pi-jefferson`. Boundary cases: a name in a registered extension's namespace, a name in an unregistered one, a bare name, and a name whose second level is a number. Verify: red at the base's absent `variables` member; the import test is red at the base because `context.ts` and `tokens.ts` import `./compact-count.ts`.
- [ ] 2.2 **The variable model, the set's ten datum groups, and the declarations' side of the move.** Write the failing test first in `tests/configuration.test.ts`, beside 2.1's source-inspection test: 'each of Jefferson's variables counts from the instant of the reading it shows'. The readings' `instants` give D11 point 1's 17 `InstantName`s distinct values, 1 000 to 17 000 in that order, and for each of the 17 variables `lookupWith()(name)` answers known and its `changedAt` returns the instant of the reading D11 point 1 names: `thinking` returns `thinkingLevel`'s, `status` returns `statuses`', `path` returns the later of `cwd` and `home` (with one reading where each is the later), `totalTokens` returns the latest of its four counts (with one reading for each of the four as the latest), and every other variable returns its own name's instant. It loads `lookupWith` from `./lookup.ts` inside its body with `await import(...)`, because `lookupWith` does not exist until 2.8. Its red is the absent set, and a `changedAt` that reads another reading, or a `$totalTokens` that reads one count, fails it. It passes at 2.8. Then create `components/variables/variable.ts` and the ten datum files, and move `compact-count.ts` there from `components/instruments/`; update `tests/notice.test.ts`'s `compactCount` import. Its imports follow extension-source-layout's “A grouping directory this change adds has a stated rule”. The model's three-way answer is `Answer` and its lookup is `VariableLookup` (the Exports and signatures section). Then take the variables off the declarations. Every variable member leaves every shipped declaration file: `variables`, `variableForms`, `variableFg` and `composed`, notice's `variableFg` (`components/instruments/notice.ts:38`) and its composed set included. Each default format is rewritten to the name the delta states: `thinking`'s `$thinking|capitalize`, `context`'s `$contextPercent/$contextWindow` and `session`'s `$sessionName`. `InstrumentDeclaration` (`instrument.ts:30-43`) becomes its own type and no longer derives from `ContractDeclaration`: its members are `name`, `defaultFormat`, `defaultLabel?`, `fills?`, `bar?`, `shownUntil?` and `options`, with `bar` leaving in 2.17 and `shownUntil` in 3.7. `VariableForm` and `ComposedFormat` (`instrument.ts:25`, `:28`) are deleted, and D3's `InternalVariable` and D4's `ComposedSet` replace them. Rewrite the test that pins the declarations (`tests/instrument.test.ts:84`): `shapes` (`:43-55`) becomes `[name, defaultFormat]` pairs with the new defaults, and `notice` keeps `$notice` until 3.7; `:88`'s `variables` assertion goes, because 2.1's inspection test is that fact's one home; `:89` asserts the new default; and rename the test 'the eleven shipped declarations own their names, variables, defaults and foundational options' to 'the eleven shipped declarations own their names, defaults and foundational options' (`tests/instrument.test.ts:84-109`). Boundary cases: a name's spelling in an extension's namespace, a bare name, and a name whose second level is a number. Verify: 2.1's source-inspection test, 2.1's import test, and the `shapes` test all pass.
- [ ] 2.3 **The published contract's shapes.** Write the failing test first: `tests/fixtures/sample-provider/spelling.mts` and its `include` entry, with two `@ts-expect-error` directives on names that are not spellable. At the base both directives are unused, which gives TS2578 twice — the red. Then add `SpelledExtension` and the `Registration` shapes to `instrument-contract.ts`, so the directives are used and the file compiles — the green. Beside `spelling.mts`, migrate `tests/fixtures/sample-provider/provider.mts` and `reserved.mts` to the new contract, renaming `provider.mts`'s extension to `sample_provider`. No test loads either fixture at runtime, so they belong with the contract change. Boundary cases: the three declarations design's Tests bullet names. `Registration<"sample-provider">` and `Registration<"Sample Provider">` each carry a `// @ts-expect-error` on the line directly above `extension:`, and `Registration<"sample_provider">` compiles. Verify: the five local commands readiness/RDY-14 measured, in this order — `pnpm pack --pack-destination "$tmp"`; `mkdir -p "$tmp/provider/node_modules/pi-jefferson"`; `cp -R tests/fixtures/sample-provider/. "$tmp/provider/"`; `tar -xzf "$tmp"/*.tgz -C "$tmp/provider/node_modules/pi-jefferson" --strip-components=1`; `pnpm exec tsc -p "$tmp/provider/tsconfig.json"`, which exits 0, and `pnpm exec tsc -p "$tmp/provider/tsconfig.reserved.json" > "$tmp/reserved.log" 2>&1`, which exits 1, with `grep -c 'error TS2344: .*a name under jefferson\. belongs to Jefferson' "$tmp/reserved.log"` printing 1. `ci.yml`'s packed-file-list step finds `extensions/jefferson/instrument-contract.ts`.
- [ ] 2.4 **The registration's retired members.** Write the failing tests in `tests/registration.test.ts`: each of D15's five members — `variables`, `variableForms`, `variableFg`, `composed`, `bar` — on a declaration is refused with D13's `retired-member` sentence, naming the first member present in D15's order — 'A retired member', their five-member case; a later registration whose declaration carries `bar` is refused the same way while taiknr's first instrument still renders ('A retired member in a later registration'); **S9b**, which is 'A declaration that carries variables' and 'A registration in the old shape' — taiknr's shape, a declaration carrying `variables` beside the bare default format `$savings`, is refused with the `retired-member` sentence, and the sentence names no format; and a provider that writes `shownUntil` has it ignored, and the registration is accepted, a pin green at the base (C6). At the base all five are accepted — the red. Then add the private constant of the five names, in D15's order, typed as a literal union; pin the declaration copy table to `keyof ProvidedDeclaration | RetiredMember`, each retired key copied as `true` when present; and refuse at arrival in the slot readiness/RDY-12 gives it: after `name-repeated` and before the default format's type check and its parse. `formats-without-composed` (`instrument-binding.ts:97`, `:211`) retires as `composed` leaves the declaration; `option-without-bar` (`instrument-binding.ts:96`, `:206`) stays until 2.17. Add the case 'formats without a composed variable': a registration whose declaration writes a `formats` object is accepted, because `formats-without-composed` retires as `composed` leaves the declaration. Boundary cases: a declaration carrying only `variables`, only `composed`, and only `bar`; a registration carrying two retired members; and a registration carrying one beside a known member. Verify: the five members' cases and S9b pass. The `shownUntil` pin passes at 2.10.
- [ ] 2.5 **The language's name grammar, its lookup, and plain mode's own parse.** Write the failing tests first, by title: 'A full stop after a name' (`on $model.` reads `model` and then the text `.`), 'An escaped dot' (`$model\.x` reads `model` and then the text `.x`), 'Two levels' (`$taiknr.a.b` is refused as a second level), "A name under Jefferson's" (`$jefferson.x`), and 'The name run reads past the dot' (`$taiknr.tokensWithheld|warning` reads the name and then a modifier). Also write plain mode's own case in `tests/format.test.ts`: `parsePlain(["tokens", "cost"], "miss", "$model")` and `parsePlain(["tokens", "cost"], "miss", "$notice")` each throw D13's `formats.miss names a value its composed variable does not carry: "<name>"`, and its red is that `parsePlain` is absent at the base. At the base the lookup is the declaration's, so every namespaced name is unknown — the red. Create `tests/lookup.ts`'s `answering(table)`, the table of answers these cases hand the parse. Then create `parsePlain(values, kind, format)` with the signature the Exports and signatures section gives, move plain mode out of `parseFormat`, and turn every plain-mode call into `parsePlain(<the composed set's value names>, kind, text)`: `configuration.ts:225`, `:345`; `instrument-binding.ts:303`, `:371`. Then change `parseFormat` to take a `VariableLookup` and read the grammar the statusline requirement 'A variable's name carries at most one namespace' states, and the one name grammar `format.ts` cites (the File Boundary's row). Give `resolveFormat` its options object, `{ preResolved?, bar? }`, in place of today's trailing positionals (the Exports and signatures section). A namespaced name answers known, unknown or pending, and the parse collects all three without refusing any. Only the name grammar's rows are refused at the read: a bare unknown name, `$jefferson.x` and a second level (D12, 'What the read's parse does with a pending name'). The bar's rows are 2.13's and the timed piece's rows are 3.3's. An unknown name in a registered extension's namespace is left to D12's check (task 4.5); until that check refuses the instrument, the resolution reads it as unknown, so it blanks a format that names it (ADR 0020). Boundary cases: the five titled cases above, whose expectations are the four outcomes codebase/CB-7 measured. Verify: the grammar's five titled cases and plain mode's case pass.
- [ ] 2.6 **The registry's one set per extension.** Write the failing tests first: after `accept("taiknr", { saved }, …)` and a later `accept("taiknr", undefined, …)`, `variable("taiknr.saved")` answers `known` with the first set's variable; `variable` answers `unknown` for an absent name in a registered namespace and `pending` for an unregistered namespace; `accept` commits the mark, the set and every declaration before any watch runs (D9), which a watch callback reading `variable(…)` and `instrument(…)` for its own registration proves; `clearProvided` drops each provider's set with its mark and keeps `jefferson`'s; and D9's own-key rule holds at the lookup itself — after `accept("jefferson", { model }, [])` and `accept("taiknr", { saved }, [])`, `variable("constructor")`, `variable("toString")`, `variable("taiknr.constructor")` and `variable("taiknr.__proto__")` answer `unknown`, while `variable("constructor.x")` answers `pending`; a lookup that indexes a plain object answers `known` for `constructor`, which is how that case is red. At the base `accept` takes no set and `variable` is absent — the red. Then change `Registry` to keep one set per extension, answered by `variable(name)` through `variableKey`, fix `variables ?? {}` only on an extension's first accepted registration this session, keep the held set for a later registration's `undefined`, and keep `hasRegistration` (`registration.ts:34`, `:61`). `accept` never refuses, so `registration.ts:30-31` stays true; `watchExtension` is task 4.5's. Boundary cases: a set for an extension with no instruments, a set for one with two, and a set whose key is a bare name. Verify: its four registry cases and the own-key case pass.
- [ ] 2.7 **The listener's tolerance and the arrival's copy.** Write the failing tests first: 'A key this Jefferson does not know' — the key is ignored and the registration accepted; 'A message missing what it must carry'; **S9d**, 'A change made after registering', the design's Tests case beside C5 (`payload.variables.saved.foreground = 5` and `payload.variables.extra`); and **S9c**, 'A second registration that carries variables', with D13's `variables-after-first` sentence, beside 'Variables after a first registration without them', 'A later registration without variables' and 'Variables in a new session'. At the base the listener copies no registration-level `variables` and refuses a registration that carries them for having no resolvers — the red. Then add D15's `VARIABLE_COPY` and `COMPOSED_COPY`, and refuse `variables-after-first` in the listener's vet, judged by `registry.hasRegistration(extension)` (readiness/RDY2-8). Its cases are written in `tests/registration.test.ts`. Boundary cases: an unknown key beside a known one, and a registration carrying only its set. Verify: its cases pass at 2.10.
- [ ] 2.8 **Jefferson's payload.** Write the failing test first: `startup` posts a registration whose `variables` is the assembled set and whose `instruments` is `SHIPPED`'s declarations, and a document read after the post resolves `$model` (S1b's render). At the base the post carries no `variables` — the red. Then assemble the set in `shipped.ts`, give `OwnRegistration` its `variables` (`registration-listener.ts:26`), and pass them from the identity branch (`:376-377`) to `accept(extension, variables, declarations)`. `AcceptedRegistration` (`:35`) gains `variables: Readonly<Record<string, InternalVariable>> | undefined` — the set `adaptProvidedVariables` returns, or `undefined` when the registration carries none; both `accept` calls (`:356` for a provider, `:377` for Jefferson's own) pass it, and `accept` keeps or fixes the set as the `registration.ts` Exports row states. Every reader the `shipped.ts` Exports row lists moves to the payload, as that row says. Add `lookupWith()` to `tests/lookup.ts` beside `answering`, now that `SHIPPED.variables` exists: it is the lookup every case that renders a variable reads. Boundary cases: a set whose extension is `jefferson`, and a set whose key is a bare name. Verify: the payload case and 2.2's case 'each of Jefferson's variables counts from the instant of the reading it shows' both pass.
- [ ] 2.9 **The binding's seam and the provider's fault.** Write the failing tests first, in `tests/registration.test.ts`: **S9a** and 'A format naming a registered variable'; 'A provided bar, form, colour and composed format'; 'Two instruments and one throwing variable', where `thinking` is configured `$thinking $taiknr.saved` and `llm` is defined as `$taiknr.saved`, `saved` throws on every render, both render nothing, and the ledger holds exactly one `taiknr's variable saved threw`; 'Two instruments and one throwing select', with the sentence `taiknr's variable state's select threw`; a form's fault and a value's fault (`'s form <form>`, `'s value <value>`), each keeping the variable's scope; 'A default format that writes its own variable bare'; and the provider-variable sentences — a text that throws, one that returns a number, one that returns a promise, a colour token the theme lacks, a `number` that returns a string, and a `foreground` that returns a number — each asserting its D13 sentence verbatim by its kind string. At the base the instrument-scoped sentence is what `registration.test.ts:1859` asserts — the red. Then bind against the lookup, and split the one adapter in two. A state composes only the composed variable its own `Parsed.names` holds. The binding reads that name's set from the lookup's known answer (`variable.composed`). It parses the set's kind texts with `parsePlain` at bind, under the state's own `formats` where it wrote one, as `instrument-binding.ts:362-372` does today. It composes the selected kind with `resolvePlain`, and hands the text as `preResolved` under that full name. `adaptProvidedDeclaration(name, declaration)` adapts only the declaration's own members, checking `fills`, `options`, each option name and `defaultLabel` in that order (the Exports and signatures section). `adaptProvidedVariables(extension, variables, view, record)` adapts a registration's set and records D13's provider-variable row: scope `variable:<ext>.<name>`, kinds `throw`, `wrong-type`, `promise`, `bad-colour`, and D13's sentences. Delete `no-resolvers` (`registration-listener.ts:194-196`). The vet calls `adaptProvidedVariables` once the envelope and the variables pass, and its result is `AcceptedRegistration.variables`, or `undefined` when the registration carries no set. Move the default format's parse into the vet as `parseFormat(lookup, defaultFormat, check)`, where the lookup answers a name in the extension's own namespace from that set when this registration carries one and from `registry.variable` otherwise, and every other name from `registry.variable`; the parse's refusal keeps `unparseable-default-format` and the sentence at `registration-listener.ts:234-238`, and `foreign-namespace` reads the parse's `names`. Each check sits where 4.3's order puts it. Boundary cases: three instruments naming one variable, a form's fault, and a value's fault. Verify: its cases pass at 2.10.
- [ ] 2.10 **The read's resolution.** Write the failing test first: a document whose row places an instrument whose format names a set variable renders the variable's text (S1b's render). At the base the read resolves through the declaration — the red. Then hand the read's `variable` lookup to the binding and resolve each row's instrument through it. `ConfigurationSource`'s `variable` is the member the `tests/configuration-source.ts` row pins, and `startup.ts` supplies it there. Boundary cases: a row placing two instruments, and a row placing an instrument whose format names nothing. Add the case 'Another provider's variable': the helper registry accepts `taiknr` with `tokensWithheld`, whose text is `"3"`; `thinking` is configured `$thinking $taiknr.tokensWithheld` with the level `high`, and the row's visible text is `Thinking: high 3`. Add "An extension's variable in another instrument": a document's own `llm` is `$taiknr.tokensWithheld` while the shipped `model` is untouched, and each row renders its own instrument's text. Both cases are written in `tests/configuration.test.ts`. Verify: its own case passes, and so do 2.1's S1a, S1b and readiness/RDY-4 case, 'A notice kind's own values stay local', 'A name with two meanings', 2.4's `shownUntil` pin, 2.7's cases, 2.8's S1b render and 2.9's cases.
- [ ] 2.11 **A document's own definitions' failing tests.** Write the failing tests in `tests/configuration.test.ts`: **S3** ('The card's instrument', 'The level's colour in a custom instrument', 'One datum, three instruments'), **S8a** (`llm` with `$model` renders, and `modle` with no format is refused) and **S8b** (a definition does not outlive its read). Add four cases the definitions settle, each red when written here and green at 2.12: 'One shared name for one datum', where `$model` in a document's own definition and in a shipped instrument render the same text; 'One definition, two rows', where one definition placed by two rows renders twice; 'Both spellings of one definition', where `llm` and `jefferson.custom.llm` in the block reject the document; and 'One definition, one configuration', where the block's configuration of a definition reaches every row that places it. Write the two cases a document's own names need too, both in `tests/configuration.test.ts`: 'A bare name the document defines', whose document is `{"instruments": {"llm": {"label": "", "format": "$model"}}, "rows": [[{"instrument": "llm"}]]}` and renders `claude-opus-4`, with the read's `warning` undefined and its `unknownNames` empty, and the helper registry's `instrument("jefferson.custom.llm")` and `instrument("jefferson.default.llm")` undefined, its red the base's placeholder render (S8a's red); and 'A name the document defines', which repeats that title. At the base a document's own instrument is not a definition — the red. Boundary cases: a definition whose format names nothing, and a definition whose format names a set variable. Verify: red at the base's absent definition path, as S3, S8a and S8b record; the four definition cases pass at 2.12.
- [ ] 2.12 **The definitions.** Build a document's own definitions before anything resolves, in the read. A definition offers `format`, `style` and `label` until group 5's key policy (5.3) gives it D8's offered keys. Add the case 'A name a shipped instrument has', where a definition named for a shipped instrument's bare name is refused, and 'A dotted key', where a definition's dotted key is read as a full name. Boundary cases: a definition named as a shipped instrument's name, a definition whose format names nothing, and a definition a row never places. Verify: 2.11's tests pass.
- [ ] 2.13 **The bar's failing tests.** Write the failing tests in `tests/format.test.ts` and `tests/configuration.test.ts`: **S4a**, which is written in `tests/format.test.ts` and is D13's `format writes a bar it cannot read: "$bar"; a bar is written $bar(name)` thrown by `parseFormat(lookupWith(), "$contextPercent $bar", fgCheck)`; **S4b** (the width it takes) and **S4c** (the piece a format's own text keeps), the scenarios of "$bar names the variable it draws" by title — 'An empty argument', 'An unclosed argument', 'A space inside the argument', 'Two arguments', 'An escaped bar', 'A modifier on a bar' and 'A bar of a count' — and 'Nine of Jefferson's variables carry a number' with `$bar(cost)`, plus its percentage and count siblings ('A bar of a cost' among them), in `tests/configuration.test.ts`. Add 'A bar of a value that is no number' in `tests/configuration.test.ts`, where a definition exists only in a read, with `llm` as `$bar(model)` with the store holding `claude-opus-4` and it draws its whole track unfilled with no warning; and 'A bar in a kind's text', where `formats.miss: "$bar(contextPercent)"` is rejected with `formats.miss puts a visual in a plain format: "$bar(contextPercent)"`, red at the base because it is an undeclared value there. The rows for both carry `2.13, 2.16` and take no redgreen label. At the base the bar's text is the declaration's — the red. Then parse `$bar(name)` into the `bar` segment the Exports and signatures section gives, `name` being the argument's full name; refuse every other bar shape with D13's format-language rows; and draw the number of the variable the segment names. Delete the test 'bar is rejected when the declaration has no width-taking variable' (`tests/format.test.ts:68-71`): its subject is retired, its bare `$bar` is S4a's, and its `$anything` is 2.5's bare unknown name. Boundary cases: a bar naming a set's number, a bar naming an unknown name, and a bar whose number the row does not hold. Verify: its parse cases pass. The cases that render through the binding pass at 2.16, where the binding reads the bar variable.
- [ ] 2.14 **The one normaliser.** Write the failing test first: `percentDrawn` in `tests/format.test.ts`, beside `drawBar`'s cases at `:701-709`, asserting `100` for `150`, and `0` for `-5`, `NaN`, `Infinity`, `-Infinity`, `"50"`, `null` and `undefined`, and its input unchanged for `0`, `43.2` and `100`. At the base `percentDrawn` is not exported — the red. Then add `percentDrawn(reading: unknown): number` to `components/visuals/bar.ts`, and make `drawBar` take the normalised number. Boundary cases: the seven listed above. Verify: the direct case passes.
- [ ] 2.15 **The bar's second call names itself.** Write the failing test first: 'Two width-taking variables', with `$bar(contextPercent) $bar(contextTokens)` and `$bar(contextPercent) $bar(contextPercent)`, asserting D13's `format names a second width-taking variable: "$bar(contextTokens)"` — the second call, as written. At the base the sentence names `"$bar"`, not the call — the red. Then carry the call as written into the sentence. The test is the base test renamed: rename the test 'a second bar rejects naming the second width-taking variable' to 'Two width-taking variables' (`tests/format.test.ts:74-76`), with the two inputs above. The width arithmetic at `format.ts:304-309` is unchanged, and S4b (2.13) pins it. Boundary cases: a bar whose text is empty, and a bar whose text fills the row. Verify: the test passes.
- [ ] 2.16 **The number's one reading, and the inspector.** Write the failing tests first, in `tests/format.test.ts`: `inspectFormats` returns the names, the one bar argument and the composed variable over a parsed set, or `{ refused: "second-bar" | "second-composed", second }`; **S5a** and **S5b**; and the two `second-bar` cases — 'Two distinct bar arguments across states', where the document's top-level format draws `$bar(contextPercent)` and a threshold's own draws `$bar(contextTokens)` and the document is rejected with `second-bar`'s sentence, and a provided instrument whose default and configured formats name two bar arguments, refused alone on the ledger. At the base there is no inspector and the threshold reads the declaration's number — the red. Then add `inspectFormats` to `format.ts`, have the binding find the instrument's bar variable from it at bind (D6) and read that slot once per sample through `percentDrawn`, and pass the normalised number to `stateAt` and to the bar's drawing in one sample: `stateAt` takes the normalised number (`number`), and its own `reading ?? 0`, its comment at `thresholds.ts:63-75` and the note that a negative reading sits below every threshold go, because the normaliser in `bar.ts` is the one home (design D7; codebase/CB-13). **S5a**, **S5b** and **S5c** are redgreen's clamp cases — a number below 0, a `NaN` reading, and a number above 100 — and 'A threshold whose own format draws the bar' is 2.16's own case, written here with the spec's input (`specs/statusline/spec.md:328-332`): `context`'s top-level format is `$contextPercent`, a threshold at 70 gives `$contextPercent $bar(contextPercent)`, and the document is accepted, filling the row's spare columns from 70. S5c's red is only a rename red, and it clears here because the binding reads the bar variable from this task onward, as 2.13's Verify states. Also have `configuration.ts` call `inspectFormats` once per configured instrument, over its formats (D8's term), after they are parsed: a `second-bar` answer rejects the document for Jefferson's own and for a custom instrument, and refuses a provided instrument alone through `source.report` on its path (`configuration.ts:433`, `:654`), with D13's `second-bar` sentence. Migrate `tests/thresholds.test.ts`'s base cases one at a time, because `stateAt` now takes the normalised number. 'A16 0 and 100 apply at their own numbers' keeps its title, and its `-0.1` assertion (`:180`) goes, because A18 is the negative reading's one home. 'A17 an unknown reading counts as 0, and the top level stays in force otherwise' keeps its title, and for each of `undefined` and `null`, `stateAt([{ activeAt: 0 }], percentDrawn(reading))?.activeAt` is 0 and `stateAt([{ activeAt: 70 }], percentDrawn(reading))` is undefined. Rename the test 'A18 a negative reading sits below every threshold' to 'A18 a negative reading draws as 0, so the state at 0 is in force' (`tests/thresholds.test.ts:190-192`), which asserts that `stateAt([{ activeAt: 0 }, { activeAt: 50 }], percentDrawn(-1))?.activeAt` is 0. Boundary cases: a threshold at 0, a threshold at 100, and no threshold; a set whose format names no bar, and one whose format names two. Verify: the tests pass, and S5a, S5b and S5c pass.
- [ ] 2.17 **The declaration's `bar` leaves, and `option-without-bar` retires.** Write the failing tests first: `context`'s declaration carries no `bar`, and its options list `BAR_OPTIONS` (rewrite `tests/instrument.test.ts:93-104` to assert that); and 'An option named without a bar' — a registration naming `thresholds` with no bar is accepted. At the base `bar` is a member, and such a registration is refused with `option-without-bar` — the red. Then remove `bar` from `InstrumentDeclaration` and from every declaration that carried it, remove `option-without-bar` from `ProvidedRefusal` (`instrument-binding.ts:96`) and its check (`:206`), and keep `BAR_OPTIONS` in `context`'s options until 5.3 deletes the constant. Until then the key check still reads `declaration.options`, and a provided declaration's opt-in is its offer. Rewrite A40, in two tests. Rename the test 'A40 a registration naming an option without a bar is refused, with its own kind' to 'A40 a registration naming an option without a bar is accepted' (`tests/registration.test.ts:2600-2615`): for `["thresholds"]` and `["fill"]`, the row naming `taiknr.usage` renders the instrument's text, not the placeholder, and no warning arrives. 'A40 the first offending option decides, and each refusal names it' (`:2617-2632`) keeps its title, and its cases become `["seconds", "thresholds"]` and `["thresholds", "seconds"]`, each refused with the `seconds` sentence; its `["fill"]` case goes. Delete the test 'every shipped declaration that can draw a bar declares the two options, and none else does' (`tests/instrument.test.ts:553-561`): the requirement it proves is REMOVED in this delta, and this task's rewrite of `:93-104` holds the interim fact that only `context` offers `thresholds` and `fill`. Boundary cases: a declaration that never carried `bar`, and a declaration whose options list `BAR_OPTIONS`. Verify: the tests pass, and the deleted test is gone with nothing left reading a declaration's `bar`.
- [ ] 2.19 **The tests the swap breaks.** With the set's files, the language, the bar and the definitions in place, migrate the suite's fixtures and assertions to the new shapes: (a) every registration built through the published contract moves to registration-level `variables` and namespaced default formats, in `tests/registration.test.ts`, `tests/configuration.test.ts` and `tests/jefferson.test.ts`; (b) every `$bar(...)` use in the four files counted with `grep -c` moves to `$bar(name)` and `variables.<x>.number`; (c) each `failed to render` assertion whose fault `adaptProvidedVariables` records moves to D13's provider-variable sentence, and each one `containProvided` records stays until 4.4 moves it to `render-threw`; every `its bar …` and `its colour …` part in `tests/registration.test.ts` — a `message`, a `part` string or a table's last column — moves to the `number` and `foreground` sentences D13 states, and after (c) `rg -n "its (variable|bar|colour|form|value|select)\b[^\"']{0,20}(threw|returned)" tests/registration.test.ts` prints only the outer boundary's then-getter lines (`:1927`, `:1940` today), which 4.4 moves; (d) the whole-text-timed and `shownUntil` fixtures change only their declaration shape here — 3.5 and 3.7 migrate them (codebase/CB-4); (e) the `noticeSeconds` assertions, the name-keyed gate and `tests/configuration-source.ts`'s `noticeGate` stay until 3.7 and 3.9; (f) the `Readings` literals move in group 1 (1.5); (g) `tests/format.test.ts:683-687`'s `resolvePlain` case passes the composed set in place of the declaration; (h) every call the new signatures break, in `tests/format.test.ts`, `tests/instrument.test.ts`, `tests/row-renderer.test.ts` and `tests/session-data-feed.test.ts` — `parseFormat(declaration, format, check)` becomes `parseFormat(lookupWith(…), format, check)` and an assertion on its result reads `.segments`; the nine plain-mode calls (`tests/format.test.ts:403`, `:655`, `:663`, `:678`, `:685`, `:687`; `tests/instrument.test.ts:528`, `:546`, `:708`) become `parsePlain(Object.keys(composed.values), kind, format)`; `resolveFormat` passes the lookup and its options object and reads `.text`; `instrumentBindings` takes 2.9's signature, and a `ConfiguredInstrument` literal writes `parsed` where it wrote `segments`; and a fixture declaration that carried its own variables passes them to `lookupWith` as Jefferson's extra set and keeps only a declaration's members, which covers `priceFixture` (`tests/format.test.ts:334`), `noticeInstrument` and `stateful` (`tests/instrument.test.ts:708`); its check is `pnpm typecheck`, because every unswept call fails it; (i) the retired-name sweep — every format string in the suite that names a retired name moves to its 'Now' name in design's clean-break table, the retired names being `$level`, `$tokens`, `$window`, `$percent`, `$input`, `$output`, `$cacheRead`, `$cacheWrite`, `$name` and a bare `$bar`, and the sweep leaves alone a notice kind's text, where `$tokens` and `$cost` are the composed set's values, and a case that asserts a retired name is refused (S1a); its check is the suite's run, because an unswept name rejects its document or fails its parse; (j) 'A2 every registration refusal part is exact' (`tests/registration.test.ts:323`), whose table is at `:336-401` — a row whose kind survives keeps its sentence, with its fixture in the new shape; the rows for 'no resolvers', for `bar`, `variableForms`, `variableFg` and `composed`, for 'formats with no composed set', for 'resolver not a function', for 'a variables entry named __proto__', for 'a composed kind Jefferson cannot parse' and for 'a variables that is not a map' are deleted, because 2.4's five-member case, 2.4's accepted `formats` case, 4.3's variable cases and 4.3's envelope case replace them; and two rows change: 'unparseable default format' takes D13's unknown-name sentence, and 'a modifier on the bar' writes `$bar(taiknr.pct)|bold` over a variable `pct` that carries `number`, asserting D13's modifier sentence. Boundary cases: a registration carrying no set, a registration carrying a set and no declarations, and a fixture whose format names a set variable. Verify: `pnpm typecheck` is clean; no file fails to load on a removed export; the whole suite passes except the export pin, "every shipped file's exported keys are pinned, and registration is the only contribution surface", which passes at 2.20.
- [ ] 2.20 **The export pin.** Add the rows the Exports and signatures section gives for `tests/jefferson.test.ts`'s pin (`:253-279`), for every new file and every changed export, and follow the pin rule that section states for every file whose runtime exports this change changes. Boundary cases: a file whose export is a type only, and a file whose export is a constant. Verify: the pin passes with every row as the files stand at 2.21.
- [ ] 2.21 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. The suite's count grows by the cases this group adds and loses none. Boundary cases: none.

## 3. The timed piece and its one repaint

3.2–3.9 are one span. 3.2 gives `timed` its four-argument signature while the binding's whole-text wrap
(`instrument-binding.ts:452-454`) still calls the three-argument one, until 3.7 deletes it. So from 3.2
the extension does not typecheck and the shipped `notice` renders nothing. The notice's constant, the
gate and the feed's parameter then go together. `pnpm typecheck` and the whole suite are green only from
3.9. 3.2–3.8's Verify each run their own cases by title, and a case that needs a later task names the
task it passes at. 3.9's Verify runs `pnpm typecheck` and the grep readiness/RDY2-11 gives.

- [ ] 3.2 **The two pure functions.** Write the failing test first: **S14** — `expiresAt(1_000, 8)` is `9_000`, `expiresAt(0, 10)` is `10_000`, and `timed` shows the piece one millisecond before the instant and hands out `undefined` at and after it, and when either instant is missing. At the base neither is exported — the red. Then add `expiresAt` and `timed` to `components/visuals/timed.ts`, edit `timed.ts`'s pin row in `tests/jefferson.test.ts` to `["expiresAt", "timed"]`, and migrate `tests/timed.test.ts`'s three-argument `timed` calls to `timed(text, changedAt, seconds, sampledAt)`. Also write 'A value that changes restarts the count' in `tests/timed.test.ts`, with three assertions: `timed("Notice: 20k", 0, 10, 13_999)` is `undefined`; `timed("Notice: 20k", 4_000, 10, 13_999)` is `"Notice: 20k"`; and `timed("Notice: 20k", 4_000, 10, 14_000)` is `undefined`. Its red is the third assertion at the base, which reads `4_000` as the instant itself. Boundary cases: seconds 0, seconds 1, and a negative instant. Verify: its cases pass by title, and the file loads.
- [ ] 3.3 **The format's `$timed`.** Write the failing tests first, in `tests/format.test.ts`, each asserting its D13 row's sentence verbatim by the row's kind string: **S6a** — `$timed(notice,8)` refused and `$timed(notice, 8)` accepted; `$timed(notice, 1)` and `$timed(notice, 60)` accepted, and `$timed(notice, 0)`, `$timed(notice, 61)` and `$timed(notice, 1.5)` refused ('Seconds outside the bounds'); the format-language row 'Any timed piece that is not `$timed(name, seconds)`' for 'A space before the comma' (`$timed(notice , 8)`), 'A second argument' (`$timed(notice, 8, 2)`), 'A leading zero' (`$timed(notice, 08)`), 'A bare visual' (`$model $timed`), 'No arguments' (`$timed()`) and 'No closing parenthesis' (`$timed(notice, 8`), each asserting that row's sentence; 'A name no variable has' for `$timed(nosuch, 5)`; 'A provider's variable timed' for `$timed(taiknr.savings, 8)`; 'In a notice kind's text' for `formats.miss: "$timed(notice, 8)"`; 'A chain after it' for `$timed(notice, 8)|accent` accepted; and 'A form after it' for `$timed(path, 5)|base` accepted. Add 'No space after the comma' for the refused `$timed(notice,8)` S6a already writes. Then, in `tests/configuration.test.ts`, add two cases whose format names the notice: 'A custom instrument naming the notice', where `llm` is `$model $timed(notice, 8)` with a notice and both pieces show; and 'A format's `$timed` number', where `llm` is `$timed(notice, 8)`, shown 7 999 ms past the notice's instant and hidden at 8 000. At the base `$timed` is the unknown variable `timed` — the red, for every case above. Then add the parse, the timed segment the Exports and signatures section gives, and the resolution's `expiries`. Boundary cases: 1 and 60 accepted; 0 and 61 refused. Verify: its cases pass.
- [ ] 3.4 **The hidden piece's edges.** Begin by creating `tests/hidden-edges.ts`, as its File Boundary row states: `within` is readiness/RDY-10's measured worker-thread guard, and `resolveHidden` takes its lookup from `tests/lookup.ts`'s `lookupWith()`. Then write the failing tests, naming each scenario of "A hidden piece takes nothing with it" by its title and its file: 'A hidden piece at the front', 'A hidden piece between two that show', 'The rest of the format and the label stay', 'The label of a format whose only content hid', 'A known empty value keeps the label' (**S6d**, a pin green at the base, which guards CR9-1) and 'A shown piece before its time' go in `tests/format.test.ts`; 'The columns come back' goes in `tests/row-renderer.test.ts`, because it needs a row holding a fill instrument. The label goes only when the content holds a timed piece and every piece of it that is not whitespace is a timed piece that hid this render (D11 (b)); a format naming no variable keeps its label. Then implement D11's two rules in `format.ts`'s resolution: drop the whitespace a hidden piece leaves at the content's start or end, one whitespace run per pass, each pass dropping an index no earlier pass dropped so the passes end within the content's segment count (redgreen-derek.md Gaps 7); return `{ text: "", expiries: [] }` when the content holds a timed piece and every piece of it that is not whitespace is a timed piece that hid; and skip the first `labelCount` segments in both rules. Add `labelCount` to `resolveFormat`'s options: the binding passes 1 when it prepended a label (`instrument-binding.ts:356-359`) and 0 otherwise, and every other call passes it too. Add the two cases readiness/RDY-10 needs: `within(5_000, …, "resolveHidden", f)` for `$timed(notice, 10) $model` and for `$model $timed(notice, 10)`, each asserting the text is `claude-opus-4`; an unbounded trim makes the call reject after 5 s instead of hanging the run, as the measured guard did after 2 s on a synchronous loop. Add the three cases readiness/RDY-11 needs: each places `llm` with no label, a context usage of 43.2%, no notice and width 20 — `$timed(notice, 10) $bar(contextPercent)` renders `████████░░░░░░░░░░░░` (20 columns, 8 filled); `$bar(contextPercent) $timed(notice, 10)` renders the same 20 columns; `$contextPercent $timed(notice, 10) $bar(contextPercent)` renders `43.2%`, its two interior spaces, then `█████░░░░░░░░` (5 filled, 8 track). A build that trims the hidden piece's whitespace after computing the bar's width draws 19 columns in the first two, which is how the case is red against that build. Add 'A timed piece whose variable is unknown', in `tests/format.test.ts`: the label is `LLM:`, the format is `$model $timed(notice, 8)`, and no notice has arrived, so the text is `LLM: claude-opus-4`. The edge trim's red is the base's absent `expiries`. Boundary cases: a piece at the start, a piece at the end, a piece between two shown pieces, and a piece whose text is empty. Verify: the cases pass and `pnpm test` does not hang.
- [ ] 3.5 **The binding's timed piece.** Write the failing test first: a row's instrument whose format names a timed piece renders the piece's text and hides it past its instant, and the helper's `expired` holds `expiresAt(changedAt, 8)` after a render in which the piece shows, and gains nothing after the piece hid. At the base the binding's timed piece is the declaration's — the red. Then hand the resolved text and its `expiries` to the binding and the repaint request to the store's `expireAt`, through the `expireAt` member the `tests/configuration-source.ts` row pins. Add `expireAt` as `instrumentBindings`' third parameter, pass `source.expireAt` at `configuration.ts:637` and `:709`, and pass a recording `expireAt` at every test call 2.19 migrated. `startup.ts` supplies `expireAt` late-bound to the live store's `expireAt`, as it supplies `repaint` (`startup.ts:29-36`). Boundary cases: a piece whose text is empty, and a piece whose instant is missing. Verify: the test passes.
- [ ] 3.6 **The commit's seam.** Create `tests/clock.ts` first, holding `clock()` moved verbatim from `tests/session-data-store.test.ts:109-148`, and edit `tests/session-data-store.test.ts` to import it. Then create `tests/footer-setup.test.ts`, as design's Tests bullet describes it: a store from `createSessionDataStore` with an injected `now` and a recording `schedule`; the rows read through `readConfiguration` with the helper, from a document whose only row places `llm` with `$timed(model, 5)`; and `installFooter` given the store's `sample` and `rendered`. Its assertions are **S13a**–**S13c** and 'A timed piece over a datum other than the notice': one callback 5 000 ms out after one render, one repaint when it fires, and nothing scheduled after the piece hid. 'A timed piece over a datum other than the notice' also asserts that the read's `namesNotice` is false, which passes at 3.9. It writes 1.2's two cases too: 'A value present when the session starts', where the store is created holding `claude-opus-4` at `now` 0 with `$timed(model, 5)` placed, the first render arms one callback 5 000 ms out, and the piece renders nothing once it fires; and 'A pulled value read again unchanged', where `$timed(contextTokens, 5)` has a context reader returning 86 400 tokens on every sample, and a render at 3 000 ms leaves the callback at 5 000, not at 8 000. Its red: there is no `rendered` seam at the base. It also goes red if `footer-setup.ts` never calls `rendered()`, or calls it before `footer.render(width)` returns. Then add `rendered` to `footer-setup.ts`'s options and call it after `footer.render(width)` returns, and have `startup.ts` pass `rendered: () => store.rendered()` to `installFooter` (`startup.ts:156`). Add the case 'a session's timed piece arms one timer from its render and clears it at shutdown' in `tests/jefferson.test.ts`, beside `:362`: before `harness().start()`, `t.mock.method` wraps `globalThis.setTimeout` and `globalThis.clearTimeout`, each recorder recording its arguments and calling the real function; the agent document is `{"instruments": {"llm": {"format": "$timed(model, 5)"}}, "rows": [[{"instrument": "llm"}]]}`; after one `session.lines(80)`, exactly one `setTimeout` has been recorded since the render began, with a delay `d` where `0 < d <= 5000`; and after `session_shutdown`, the handle that call returned has been passed to `clearTimeout`. Its red is the base's unknown `llm`, which arms nothing; after the change it is red if `startup.ts` passes no `rendered`, or an `expireAt` that never reaches the store. Boundary cases: a render that collects nothing. Verify: the test passes, and `rendered()` is called only after `footer.render(width)` returns, never in a `finally` (CR8-3).
- [ ] 3.7 **The notice's declarations.** Write the failing test first: `notice`'s declaration carries no `seconds` and its default format is `$timed(notice, 10)`, `InstrumentDeclaration` carries no `shownUntil`, and the store's options carry no `noticeSeconds`. At the base all three are members — the red. Add the cases over the `notice` instrument, each with readings in 3.7's shape, with `instants.notice` and no `shownUntil`: 'A document's own visible time', where `notice` is configured `$timed(notice, 3)` and shows at 2 999 ms and hides at 3 000; 'Two instruments hide the notice in one render', where one row places `notice` and another places `llm` as `$timed(notice, 8)`, both showing before 8 000 ms and both rendering nothing at 10 000 in one render; 'A notice format with no timed piece', where `notice` is configured `$notice` and is still shown 10 000 ms past; 'The retired option', where `notice` with `seconds: 8` is rejected with `instrument "notice" carries an option its declaration does not have: "seconds"` (`configuration.ts:452`). The four cases are written in `tests/configuration.test.ts`, and each is red at 3.7's start. Then delete `NOTICE_SECONDS` from `components/instruments/notice.ts` and its `shownUntil` member (`:41`); delete the binding's whole-text `timed()` wrap (`instrument-binding.ts:452-454`), with the `shownUntil` it reads; delete `shownUntil` from `InstrumentDeclaration` (`components/instruments/instrument.ts:41`); make `Readings.notice` a `readonly notice?: Notice`; delete `Timed` (`session-data-store.ts:20`); drop `noticeSeconds` from the store's options (codebase/CB-2); set the default format; and drop `NOTICE_SECONDS` from `notice.ts`'s pin row. `tests/instrument.test.ts:92`'s notice options lose `seconds`, and `shapes`'s entry for `notice` becomes `$timed(notice, 10)`. Then make five more edits this task owns. Migrate 'A8 a bare name and jefferson.default.* name one instrument, with one configuration' (`tests/configuration.test.ts:929-943`): its document's `notice: { seconds: 7 }` becomes `notice: { format: "$timed(notice, 7)" }`, and `:942`'s `noticeSeconds` assertion and the destructured `noticeSeconds` go, because the holder assertion at `:940-941` is its proof; the title stays. Delete the test 'a notice cell takes the declared seconds, or the declared default of ten' (`tests/configuration.test.ts:1348-1354`). Delete the test 'a seconds value outside the bounds rejects the document and names the option and the value' (`tests/configuration.test.ts:1356-1368`). Delete the test 'a timed declaration shows its text until its instant and nothing after it, label included' (`tests/instrument.test.ts:486-506`). The facts those tests held have homes this task writes: the `$timed(notice, 10)` default is this task's declaration case, a document's own time is 'A document's own visible time', the refusal is 'The retired option', and the 1–60 bound is 3.3's 'Seconds outside the bounds'. Then migrate the fixtures this task owns: `tests/session-data-store.test.ts`'s `shownUntil` and `noticeSeconds` assertions (`:151`, `:164`, `:504-628`), whose still-held-notice behaviour is S10d's, and whose test at `:582` asserts that the newer notice's `instants.notice` is its own arrival's instant; `tests/instrument.test.ts`, rewriting the notice-default case `:508-518` to `$timed(notice, 10)` with an `instants.notice` and a `sampledAt` 4 000 ms and 10 000 ms past it (S6c's recipe), and dropping `shownUntil` from the notice fixtures at `:423-432`, `:451`, `:530` and `:548`, giving each an `instants.notice`; and `tests/format.test.ts:651`, `tests/row-renderer.test.ts:200`, `:228` and `:231` and `tests/configuration.test.ts:1375`, giving each `Readings` literal an `instants.notice`. Boundary cases: a document writing `seconds`, and a notice's declaration with no `shownUntil`. Verify: this task's own tests pass.
- [ ] 3.8 **The feed's gate.** Write the failing test first: the feed's last parameter is `namesNotice: boolean`, and its result carries `openNotice`. At the base the parameter is `noticeSeconds` — the red. Then change the parameter, add `openNotice`, move `tests/session-data-feed.test.ts:82`, `:90` and `:331-377` off `noticeSeconds`, and drop `shownUntil: 10_000` from the notices `:346`, `:352`, `:369` and `:371` compare, because the store stamps no shown-until instant from 3.7. Boundary cases: a feed opened with `true`, and one opened with `false`. Verify: this task's own tests pass.
- [ ] 3.9 **The read's gate and its two late binds.** Write the failing tests first, in `tests/configuration.test.ts` and `tests/jefferson.test.ts`. In `tests/jefferson.test.ts`, the end-to-end case beside `:362` is titled 'A custom instrument names the notice' (readiness/RDY-15): the agent document is `{"instruments": {"llm": {"format": "$timed(notice, 8)"}}, "rows": [[{"instrument": "llm"}]]}`; the session takes the seven subscriptions `:367-370` lists, and after the same `message_end` `:375-379` dispatches the row shows `Cache miss: 20k tokens re-billed (~$0.10)`; the test dispatches `session_shutdown`, as `:384` does. At the base `llm` is unknown, so only the four subscriptions `:387-394` lists are taken — the red. "A threshold's own format names the notice" is the second case there, written beside `:387`: the agent document is `{"instruments": {"context": {"format": "$contextPercent $bar(contextPercent)", "thresholds": [{"activeAt": 70, "format": "$timed(notice, 8) $bar(contextPercent)"}]}}, "rows": [[{"instrument": "context"}]]}`; after `harness().start()`, the subscriptions are the seven `:367-370` lists, and the test then dispatches `session_shutdown`; its red is the base, where `$contextPercent` rejects the document and the default row takes four. 'a provided instrument that registers after the session starts opens the notice path, and its row shows the notice' is the third (readiness/RDY4-8): the agent document is `{"instruments": {"taiknr.savings": {"format": "$timed(notice, 8)"}}, "rows": [[{"instrument": "taiknr.savings"}]]}`; after `pi.start()` the test posts `{ extension: "taiknr", variables: { saved: { text: () => "saved" } }, instruments: [{ name: "savings", defaultFormat: "$taiknr.saved" }] }` on `pi.events`; it sets `session.host.entries` and dispatches the `message_end` of `:371-380`; and it asserts the row's stripped line includes `Cache miss: 20k tokens re-billed (~$0.10)` before it dispatches `session_shutdown`. Its red at the base is the gate, which keys on the instrument named `notice`, so `message_end` has no handler and `pi.dispatch` fails its `assert.ok`; after the change it is red against a `startup.ts` whose `noticeNamed` does not reach `openNotice`. In `tests/configuration.test.ts` the cases are configuration-level: 'A custom instrument alone hides the notice', where the document defines `llm` as `$timed(notice, 8)` and places it, and places no `notice`, the read's `namesNotice` is true, at a `sampledAt` 4 000 ms past `instants.notice` the row shows the notice and the helper's `expired` gains the instant 8 000 ms past, and at 8 000 ms past the row renders `""` and `expired` gains nothing, its red the base's absent `namesNotice`; 'An unplaced instrument binds later' (readiness/RDY-9), where `taiknr.savings` is configured `$timed(notice, 8)`, no row places it, and the helper registry accepts `taiknr` after the read — the read's `namesNotice` is false and the helper's `noticeNamed` count is 0, and with a row placing it the count is 1; and 'A document the configuration rejects', which is the test 'no notice cell, the default row and a rejected document each take no visible time' migrated to `namesNotice` assertions (`tests/configuration.test.ts:1420-1432`). Then compute `namesNotice` from the parsed formats, call `noticeNamed` on a late bind, and have `startup.ts` supply `noticeNamed` late-bound to the live feed's `openNotice` (D10), as it supplies `repaint` and `expireAt`. Delete `noticeGate` from `ConfigurationSource`, from `startup.ts:136` and from `tests/configuration-source.ts` (`:32`, with its import at `:12`), delete `NOTICE_GATE` from `shipped.ts` and its pin row, delete `noticeSeconds` from `Configuration` and from `startup.ts:141` and `:144`, delete the read's `seconds` branch (`configuration.ts:460-465`, `:499`) and `declaredSeconds` (`:246`, `:399-400`, `:501`, `:636`) with `noticeSeconds` (`:649-651`), and edit the pin rows at `tests/jefferson.test.ts:274-275`. Verify: the cases pass; the design's Tests bullet for `tests/configuration.test.ts` — the notice hook fires only for a placed instrument — passes as written, which 'An unplaced instrument binds later' is; `pnpm typecheck` is clean; and `rg -n "shownUntil|noticeSeconds|NOTICE_SECONDS|NOTICE_GATE|noticeGate|Timed<|declaredSeconds|seconds must be" extensions tests` prints nothing.
- [ ] 3.10 **Verify the group.** `pnpm typecheck` and `pnpm test` are green, including the new `tests/footer-setup.test.ts`. Boundary cases: none.

## 4. The provider's boundary and its one check

- [ ] 4.1 **The boundary's failing tests.** Write the failing tests first: S2 restated — a document defining `llm` with `$taiknr.savings` is accepted while `taiknr` is pending, and its row renders `blank` (`DEFAULT_CELL_TEXT`); once `taiknr` registers, the join swaps the holder and requests one repaint; once `taiknr` reports, the row renders `$4.10`. At the base a held instrument renders nothing at all, and redgreen S2 records that its assertion was relaxed — the red. Add the boundary's own cases by title: 'A dot and a name after it', 'The extension not yet registered', 'Two extensions, in either order', 'The extension's registration is refused', 'The extension registers later', 'Still unregistered at startup' — asserting `namespace-unregistered`'s sentence as `acceptedWarning(path, unknownNames, pendingNamespaces)` composes it — 'A provided instrument's own variable's form, registered late', where `taiknr.savings` is configured `$taiknr.saved|short`, taiknr declares `short` and registers after the read, and the row renders the form (green at 4.5) — and 'A provider's variable inside the bar'. 'Still unregistered at startup' gains its other half: taiknr registers from its own `session_start` handler after Jefferson's read, the held `llm` binds, and the startup warning names no namespace. Its cases are written in `tests/configuration.test.ts` through the helper's registry, except 'Still unregistered at startup', which is written in `tests/registration.test.ts` beside `:281`. Boundary cases: a namespace that registers after the read, one that never registers, and one whose registration is refused. Verify: red at the base's absent hold and join, as S2 records.
- [ ] 4.3 **The vet's order and its checks.** Write the failing tests first, in `tests/registration.test.ts`, each asserting D13's sentence by its kind string: `unspellable-name` for the extension `Taiknr Pro` ('An extension name a format cannot spell'), a variable `tokens-withheld` ('A variable name a format cannot spell') and a form `short-form` ('A form name a format cannot spell'); `variable-member-unusable` for a `text` that is a string ('A member Jefferson cannot use'), for both `text` and `composed`, and for neither ('A variable with both text and composed'), and for `composed` with `forms` and `composed` with `number` ('A composed variable with forms or a number'); `unparseable-composed-format` for the kind text `$nosecs left` against values `{ secs }` ('A composed kind text that does not parse'); and `foreign-namespace` for a default format `$other.x`, with `other` registered and without it ('A default format naming another extension's variable'). Add the two two-fault cases: the `Taiknr Pro` extension with a declaration carrying `bar`, where `unspellable-name` wins; and a variable fault beside a declaration fault, where the variable's sentence wins. Its red is no spike check; `redgreen-derek.md` 'Not verified'. Add the case 'An option outside the accepted set': `options: ["seconds"]` is refused with `registration-listener.ts:214-218`'s sentence, a pin green since 2.9. Add the envelope case `{ extension: "taiknr", variables: "x", instruments: [] }`, refused with the `variables` row D13 gains, and the case 'a variables entry named __proto__': `variables: Object.defineProperty({ saved: { text: () => "s" } }, "__proto__", { value: { text: () => "x" }, enumerable: true })` is refused with `unspellable-name`'s sentence `taiknr's variable __proto__ cannot be written in a format`; a copy that assigns entries loses the key, and the registration is then accepted, which is the red. Then order the vet's checks, the first fault winning: the envelope (`registration-not-object`, `registration-no-extension`, `jefferson-claim`, the extension's spelling, `no-instruments`, `variables-after-first`, then a `variables` that is present and is not a plain object); then each variable, in key order; then each declaration (`declaration-not-object`, `declaration-no-name`, `name-taken`, `name-repeated`, `retired-member`, `no-default-format`, `adaptProvidedDeclaration`'s four checks in the Exports section's order, `unparseable-default-format`, then `foreign-namespace`); then the fields. Boundary cases: a fault in the envelope beside one in a declaration, a fault in a variable beside one in a declaration, and two faults in one declaration. Verify: the cases pass.
- [ ] 4.4 **The outer boundary's scope.** Write the failing tests first: the four cases 'The boundary follows the variable' lists — 'A document's own instrument naming a provider's variable', 'A then getter that throws in a custom instrument', 'A then getter that throws in a shipped instrument' and 'Two instruments and one escaping variable' — each asserting `render-threw`'s sentence `an instrument naming taiknr's variables failed to render` (codebase/CB-14). At the base a custom or a shipped instrument naming `$taiknr.x` is unwrapped, so its `then` getter's throw escapes `render` (T4, measured) — the red. Then wrap the instrument by its `namespaces` rather than its name, and have `containProvided(instrument, namespaces, record)` take them. Boundary cases: a form's fault, a value's fault, and a fault in the instrument's own text. Verify: 'A document's own instrument naming a provider's variable', 'A then getter that throws in a custom instrument', 'A then getter that throws in a shipped instrument' and 'Two instruments and one escaping variable' pass, each asserting `render-threw`'s sentence.
- [ ] 4.5 **The join and the read's check.** Write the failing tests first: S2's three moments, and the join's own cases by title — 'Two extensions, in either order', 'The extension's registration is refused', 'A held instrument binds later' and 'A dot and a name after it'; 'A held instrument binds later' with `llm` = `$timed(notice, 10) $taiknr.savings` and the helper's `noticeNamed` count asserted at 1; and 'A held instrument that never binds' — `llm` is `$timed(notice, 8) $taiknr.saved` and is placed, and the helper registry never accepts `taiknr`, so the read's `namesNotice` is false and the helper's `noticeNamed` count stays 0. Both are written in `tests/configuration.test.ts` through the helper's registry. Then comes 'The extension registered before the read', the second half of readiness/RDY-4 — with `taiknr` registered and a document configuring `thinking` with `$thinking $taiknr.nosuch` beside a row placing `path`, `thinking` alone is refused and its rows render `blank`, the ledger holds one `unknown-provider-name` record with D13's first sentence for that row — `thinking` names `$taiknr.nosuch`, which `taiknr` does not provide — and the row placing `path` still renders; its red is group 2's behaviour, in which `thinking` merely blanks. At the base there is no join — the red. Then add the join, the `watchExtension` registration through the member the `tests/configuration-source.ts` row pins, and the one provider-dependent check, which holds D13's `unknown-provider-name` rows for `$ext.x`, a `|name` after one, and `$bar(ext.x)`; the read calls it, and so does the join. `startup.ts`'s `resources_discover` handler hands `acceptedWarning` only the pending namespaces whose extension `registry.hasRegistration` still answers false, as it filters `unknownNames` at `startup.ts:64`. Boundary cases: two namespaces, one namespace, and no namespace. Verify: the four cases pass and 'A held instrument binds later' passes; S2 passes — `blank` while pending, `$4.10` after the join, and exactly one repaint requested by the join — and 'A dot and a name after it', 'Two extensions, in either order' and 'The extension's registration is refused' each assert `DEFAULT_CELL_TEXT` while held (codebase/CB-1).
- [ ] 4.6 **A refused definition's text.** Write the failing test first: a definition `llm` whose format names `$taiknr.nosuch` with `taiknr` registered joins `reading.refused` and renders `blank`, with one `unknown-provider-name` record naming `llm`. At the base a definition's text is not refused — the red. Then make a definition's text answer the check's refusal, and read it as `blank`. Boundary cases: a definition whose format names nothing, and one whose format names a known name. Verify: the test passes.
- [ ] 4.7 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. Boundary cases: none.

## 5. The options the formats name

- [ ] 5.1 **The key policy's failing tests.** Write the failing tests first: **S7a**, the shipped `path` given a `formats` object, rejected with `instrument "path"'s formats need a composed variable`, and **S7b**, the shipped `context` writing `$contextPercent` and a threshold, rejected with `instrument "context"'s thresholds need a bar` — both document-channel cases, red at the base and green at 5.3 — and the provided-instrument cases as further clauses: `option-without-format`'s `fill` sentence; a provided instrument given a key its declaration does not offer, refused alone with `configuration.ts:284`'s sentence, `"<name>" is configured with "<key>", which the instrument does not declare`; the custom-instrument cases 'A custom instrument words its own notice kinds', where a definition writes a `formats` object for a kind `$notice` carries, and 'A written format that drops the default's composed variable', where a definition's own format names no `$notice` while the instrument still writes `formats`, both green at 5.3; and a provided instrument that offers `thresholds` while its formats draw no bar, refused alone with `option-without-format`, in both load orders. Write "A custom instrument's thresholds" with the spec's input (`specs/statusline/spec.md:321-326`): `llm` is `$contextPercent $bar(contextPercent)`, with a threshold at 90 whose format is `$contextPercent|error $bar(contextPercent)`, so from 90 the percentage takes `error`'s foreground and below 90 the top level's; until 5.3 turns it green, its red is `configuration.ts:452`'s unknown-option sentence for `thresholds`. At the base the key policy reads the declaration's options — the red. S7a and S7b are written in `tests/configuration.test.ts`. Boundary cases: a key the parse supports, a key the parse does not, and a key the declaration does not offer. Verify: red at the base's absent parse-driven policy, as S7a and S7b record.
- [ ] 5.3 **The key policy.** Write the failing test first: a document's key is accepted when the parse supports it and refused when it does not. At the base the policy reads the declaration — the red. Then set the policy from the parse, using the inspector 2.16 created, and give each definition D8's offered keys. Create `OFFERED_OPTIONS` beside `FOUNDATIONAL_OPTIONS`, as the Exports and signatures section defines it; point every shipped declaration's `options`, every definition, and `adaptProvidedDeclaration`'s accepted option names at it; delete `BAR_OPTIONS`; and, in this same task, edit `instrument.ts`'s pin row to `DEFAULT_CELL_TEXT`, `FOUNDATIONAL_OPTIONS` and `OFFERED_OPTIONS`. Its failing tests also add the declarations test's options assertions (`tests/instrument.test.ts:90-94` and `:102`, as 2.2 and 2.17 left them), rewritten as `assert.deepEqual(declaration.options, OFFERED_OPTIONS)` for every shipped declaration; their red is that only `context` offers `thresholds` and `fill` at this task's start, and only `notice` offers `formats`. Boundary cases: a key whose parse is refused, a key whose parse is accepted, and a key the declaration does not offer. Verify: the test passes.
- [ ] 5.4 **The provider's dependent check.** Write the failing tests first, each in both load orders: 'A provider's composed variable, in either order'; 'A second composed variable from a provider', with `second-composed`; 'formats over a provider's variable that is not composed', with `option-without-format`'s `formats` branch; 'A provided instrument's formats over Jefferson's variables'; "A provided instrument's formats", where taiknr's `state` is composed with the kind `busy` and the value `secs`, taiknr's declaration is `{ name: "status", defaultFormat: "$taiknr.state", options: ["formats"] }`, the block gives `taiknr.status` `formats: {"busy": "working $secs"}`, the option is accepted, and once `state` selects `busy` and `secs` hands out `12` the row renders `working 12`; `settings-formats-kind` for a kind the composed variable does not carry; and `settings-formats-parse` for a kind text `$nosecs`. At the base the check judges no composed rule — the red. Then make the check depend on the provider's registration, adding the composed rules to that same function: `second-composed`, the `formats` branch of `option-without-format`, `settings-formats-kind` and `settings-formats-parse`. Boundary cases: a provider registered before the read, after the read, and never. Verify: the cases pass in both orders.
- [ ] 5.6 **Verify the group.** `pnpm typecheck` and `pnpm test` are green. Boundary cases: none.

## 6. The finished change's verification

- [ ] 6.1 **The suite's two runs.** Run `pnpm typecheck` and `pnpm test` twice on the finished change. Verify: both runs are green and the counts match.
- [ ] 6.2 **The proof map's walk.** Walk the Scenario proof map row by row. Verify: every Test cell's title is a `test(...)` title in the row's file (its own path prefix, else its requirement's) and passes in 6.1's run; a miss fails this task, which never writes a proof.
- [ ] 6.3 **The change's own validation.** Run `openspec validate custom-instruments --strict` and `openspec validate --specs --strict`. Verify: both commands exit 0. Before PR #26 archives, the only "Archive would refuse this delta" lines are the two INFO lines for "A faulting bar is unknown, and blanks only a drawn bar" and "A threshold compares the bar's own reading" (settled redgreen-8). After it archives, the Migration Plan's step 4 holds: no such line.
- [ ] 6.4 **The export pin's final run.** Run the export pin's own test. Verify: it passes and its rows match the Exports and signatures section.

## 7. Joel's own observation

This group changes no code. Its task is Joel's, and the writer of this file never ticks it.

- [ ] 7.1 **Joel's observation.** Joel runs the finished change in his own pi and reports what he sees. The writer of this file records his words verbatim and ticks this task only on his report. Boundary cases: none.
