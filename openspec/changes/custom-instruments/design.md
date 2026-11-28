# Design

## Context

The motivation is `proposal.md`'s: a user cannot compose an instrument because every instrument carries
its own small vocabulary. This section records only what shapes the approach.

**What exists today.** Each of the seventeen names belongs to one instrument's declaration, which
carries `variables`, `variableForms`, `variableFg`, `composed` and `bar` (`research-
eleanor.md` §1; `instrument-contract.ts:34-50`, read in `michael-orientation.md` S6). `shownUntil` sits on Jefferson's internal declaration only
(`components/instruments/instrument.ts:41`), so the contract citation covers the other five.
`format.ts` resolves a name against the declaration it is handed (`format.ts:52-58`, measured in
`michael-orientation.md` O1 evidence). The data itself is already one store; only the *names* are
everywhere local to an instrument — `michael-orientation.md` S1, and trap T5 for why the bar cannot
recover a number from a variable's text.

**What the seams are today, and where they leak.**
- The notice path is keyed to the instrument's name (`configuration.ts:648-651`), and the store stamps
  a notice's instant from one `seconds` value (`data/session-data-store.ts:133-138`) — `T8`, and
  `michael-council-rulings.md` M3.
- The outer provider boundary is applied only where `isProvidedName(declaration.name)` is true
  (`configuration.ts:640-642`), so a shipped or custom format naming `$taiknr.x` runs provider code
  unwrapped — `T4`, measured.
- The threshold state's reading comes from `declaration.bar` (`instrument-binding.ts:393-416`), one
  slot per instrument per sample — PR #26 DEC-6, which this change keeps.
- Two places clamp a reading on their own (`thresholds.ts:72-74`, `bar.ts:23-26`), and they disagree
  below zero: `stateAt(-5)` picks the top level while `drawBar(-5)` draws nothing — `T6`, measured.
- The option check runs before the format is parsed (`configuration.ts:449-455`) — `T12`.
- A name carried in the registry survives every read (`registration.ts:72-80`), so a definition that
  entered it would outlive its document — `T11`.

**Constraints that bind the shape.**
- The import direction (`ARCHITECTURE.md`, “Import direction”): `format.ts` imports only the types of
  `components/instruments/` and `data/`, and `components/` imports only the types of `data/`.
- The published contract is types only, lives at `instrument-contract.ts`, is reached through
  `exports["./instruments"]`, and a CI step pins its path in the packed file list (`AGENTS.md`).
- Node strips types at load, so every file stays erasable TypeScript, and relative imports carry the
  `.ts` extension (`AGENTS.md`).
- Vocabulary: users and extension authors read only “row” and “instrument” (ADR 0015), so every new
  name, option, warning and document sentence this design adds uses those two words.
- This branch is stacked on `bar-thresholds` (PR #26, approved, unmerged), and every MODIFIED block
  copied from its unarchived text must be re-diffed after it archives — `michael-council-rulings.md`
  M10.
- Joel's rulings in `owner-rulings.md` and Michael's thirty-seven in `michael-council-rulings.md`
  decide the behaviour; this document decides placement and mechanism only, plus the questions the
  council left to it (O1, O2's contract, O3, O4's remainder, and O8's trigger).

## Goals / Non-Goals

**Goals:**

- One shared set of variables, passed to the format language as a value, so any instrument may name any
  of them and no instrument holds one.
- A document defines its own instruments, resolved from the read and gone with it.
- `$bar(name)` and `$timed(name, seconds)` name the variable they show, and the number and the instant
  each needs come from that variable and from one function apiece.
- Every new refusal has one scope, one sentence, one channel and one dedupe, settled here rather than
  during implementation (`michael-council-rulings.md` M12).
- The provider contract carries its variables once, at the registration level, keeps the channel
  `jefferson:registration`, and leaves taiknr a stated, separate move (Q1(b)).
- A migration a reader can follow without reading this change's artifacts: the order, the rename table,
  the revert set and the version-skew matrix.

**Non-Goals:**

- Moving taiknr (Q1(b)), giving a provider's variable a visible time of its own (`michael-
  orientation.md` S10, the 2026-11-16 follow-up left open), adding session data (S12), building the
  spinner card's `$working` (S12, the neighbouring card owns its timer), revising the 2026-11-25
  provider opt-in (S9), reporting a document's refusals from `/jefferson` (M37), and memoising a
  shared provider variable across instruments (M34).
- A new capability. The behaviour lands in the four that own it, as `proposal.md`'s Capabilities
  section argues.
- Any alias for a retired name (R6), any rename table in code (M23), and any second contract kept in
  step with the first (Q1 option (c), refused).

## Module & File Placement

Four layers, named the way the repository already names them: the **format language** (`format.ts` and
`thresholds.ts` at the root of `extensions/jefferson/`), the **data home**
(`extensions/jefferson/data/`), the **render components** (`extensions/jefferson/components/`), and the
**wiring** (`startup.ts`, `configuration.ts`, `registration.ts`, `registration-listener.ts`,
`shipped.ts`), which composes the others and is the only layer that reads the registry.

### New files

| Path | The one responsibility it owns |
|---|---|
| `extensions/jefferson/components/variables/variable.ts` | The variable model: the shape of one variable (its text, forms, colour, number, last-change instant and composed set) and the lookup a format resolves names through. It imports the published contract's types, as `components/instruments/instrument.ts:8` does today. Types and one pure key builder, no I/O. |
| `extensions/jefferson/components/variables/model.ts`, `thinking.ts`, `context.ts`, `tokens.ts`, `cost.ts`, `session.ts`, `path.ts`, `branch.ts`, `status.ts`, `notice.ts` | One datum group's names, per file: what each name hands out, its forms, its colour, its number and the reading its instant comes from. Each imports host packages, the types of `data/` and its own directory (`compact-count.ts`), and no other file of this package. |
| `extensions/jefferson/components/variables/compact-count.ts` | Moved from `components/instruments/compact-count.ts`, which is deleted. The count formatter `context.ts` and `tokens.ts` under `components/variables/` share. |

**Why the set needs its own directory, with one file per datum group.** Three homes were possible and
each fails on its own terms:

- **`data/`.** The data home holds readings and must not read configuration (the `session-data-store`
  delta's own sentence). A variable is a name a format writes, with forms and a colour — display, not
  measurement — so putting it there would give the store a second reason to change and would put a
  theme-dependent colour in the layer `format.ts` reads as data.
- **A single `variables.ts` at the root.** `format.ts` may import only the *types* of
  `components/instruments/` and `data/`, so a type at the root would be unreachable from the one file
  that needs it, and seventeen names in one file make a rename a many-hunk edit.
- **`components/instruments/`.** An instrument holds no variables (the delta's own requirement), and
  the inspection scenario checks that no declaration carries one. A variable model inside that
  directory would make the directory answer two reasons to change and leave the scenario passing for
  the wrong reason.

One file per datum group mirrors the shipped instruments' own layout, which is the layout the rule in
`extension-source-layout` gives an instrument: a new name lands in the one file that names its datum,
beside the instrument that shows it. `blank` has no variables and so has no variable file.

### Modified files

| Path | What changes, and the single responsibility it keeps |
|---|---|
| `extensions/jefferson/format.ts` | The language: the one name grammar `statusline`'s 'A variable's name carries at most one namespace' states, read as the longest run `^[A-Za-z0-9_]+(?:\.[A-Za-z0-9][A-Za-z0-9_]*)?` with no end anchor from the text after `$`, `$bar(` or `$timed(`; when the character after the run is `.` and the one after that a letter or digit, the name is a second level and refused; the grammar the `statusline` requirements “$bar names the variable it draws” and “$timed names the variable it shows and for how long” state, and the refusals D13 lists; a variable lookup taken as a parameter instead of a declaration; forms, colour and composed set read from the variable; a chain after `$timed(...)`, read as one written directly after the variable it names; one exported inspector that reports every variable an instrument's parsed formats name, the bar variable and the composed variable among them; a lookup that answers a namespaced name as known, unknown or pending, collecting a pending name rather than refusing it (D12); and a resolution that resolves a timed piece, drops the whitespace a hidden piece leaves at the content's edges, reports a format whose every piece hid, and returns the text with the `expiresAt` of each timed piece it showed (D11). No registry, no document, no store. |
| `extensions/jefferson/thresholds.ts` | The bar's number into a state: reads the one clamped number, keeps the defaults, the `>=` rule, the four-item cap and key-by-key layering. It no longer derives anything from a declaration. |
| `extensions/jefferson/configuration.ts` | The document read: build the read's definitions before anything resolves; parse an instrument's formats before checking its keys; derive its allowed keys by D8's policy; refuse the retired `seconds`; compute the notice gate from the placed formats; keep the whole-document rejection for Jefferson's own and custom instruments; hand `expireAt` to both `instrumentBindings` calls (`:637`, `:709`); call `noticeNamed` after a late bind of a placed instrument, one with a holder, whose D8 list holds `notice` (D10); and the one provider-dependent check D12 names, called by the read and by the join. |
| `extensions/jefferson/registration.ts` | Providers: one set per extension, keyed by extension and fixed at its first accepted registration this session; `clearProvided` drops each provider's set with its mark and keeps `jefferson`'s (D9); instruments and watches keyed by extension and by full name; one lookup over every accepted set; `hasRegistration` for the delayed check; `accept` commits the mark, the variable set and every declaration before any watch runs; `watchExtension` (D9, D12). |
| `extensions/jefferson/footer-setup.ts` | The one place a footer render begins and ends: its `render` calls the store's `rendered()` after `footer.render(width)` returns, so every render commits the expiries it collected, and a render that collected nothing cancels the pending repaint. |
| `extensions/jefferson/registration-listener.ts` | The new registration shape at the boundary: variables once per registration, each variable copied at arrival through `VARIABLE_COPY` (D15), retired members copied for presence and refused before the default format is read (D15), a name a format cannot spell refused, a second registration carrying variables refused whole, and the registration's own checks: a provider's default format parsed against its own variables and Jefferson's, each composed variable's kind texts parsed as plain formats against that set's `values`, after that variable's member checks, and D5's `foreign-namespace` rule. It runs no check of a document's instrument. |
| `extensions/jefferson/startup.ts` | The composition root: posts Jefferson's own payload on `jefferson:registration`, supplies the clock, the repaint request, `expireAt`, `rendered` and `noticeNamed` late-bound to the live store and feed, prints the one warning for a namespace still unregistered when startup completes, and requests the repaint a late registration needs. |
| `extensions/jefferson/shipped.ts` | Jefferson's own registration payload: `SHIPPED`'s declarations plus the assembled shared set, exported as what startup posts. The name stays; the payload gains one member. |
| `extensions/jefferson/instrument-contract.ts` | The published types, and nothing else: `Registration`, `ProvidedDeclaration`, `VariableDeclaration`, `ContractVariable` and `ComposedSet`. `variables` sits at the registration level, and the extension-name check is on the property's type. These replace `ContractDeclaration` and `ComposedFormat`; types only, as now. |
| `extensions/jefferson/components/instruments/instrument.ts` | The internal declaration: a name, a default format, a default label, the keys it offers (D8) and `fills`. The retired members leave it. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | The seam and the boundary: bind a declaration against the lookup and the settings; find the instrument's one bar variable from all its formats; read that slot once per sample through the one normaliser; hand the format resolution its pieces; take a provided declaration and a registration's variable set into the internal shape with two adapters, `adaptProvidedDeclaration` and `adaptProvidedVariables`, the second guarding each function and checking a colour token as its call returns; wrap any instrument whose D8 list holds a provider's variable; tell the resolution which leading segment is the label and leave the whole-text `timed()` wrap out (D11); pass each instant the resolution returns to `expireAt`, comparing nothing itself; and have `containProvided` take the instrument's provider namespaces from its D8 list and record D13's `render-threw` row, never the instrument's name. |
| `extensions/jefferson/components/instruments/model.ts`, `thinking.ts`, `context.ts`, `tokens.ts`, `cost.ts`, `session.ts`, `path.ts`, `branch.ts`, `status.ts` | Each keeps a declaration only: name, default format, default label, and the keys every Jefferson instrument offers (D8). No shipped declaration lists a conditional key of its own. The resolvers, forms and colours move to the matching file under `components/variables/`. |
| `extensions/jefferson/components/instruments/notice.ts` | Its declaration, with no `seconds` and the default format `$timed(notice, 10)`. The kind texts and their value names move to `components/variables/notice.ts`, because the composed set now belongs to the variable. |
| `extensions/jefferson/components/instruments/blank.ts` | Keeps its name, placeholder format and `fills`; the retired `variables` member leaves it. |
| `extensions/jefferson/components/visuals/bar.ts` | The bar: the one normaliser (`NaN` and non-numbers to 0, below 0 to 0, above 100 to 100) and the drawing, which takes an already-normalised number and never sees `NaN`. Imports nothing of this package. |
| `extensions/jefferson/components/visuals/timed.ts` | The timed piece: `timed` takes the text, the datum's last-change instant, the format's seconds and the render's `sampledAt`, and returns the text or `undefined`; `expiresAt` is the one computation of the hide instant, which `format.ts`'s resolution returns for each piece it showed. Holds no time, reads no clock, imports nothing. |
| `extensions/jefferson/data/session-data-store.ts` | The store: one last-change instant per reading (D11 point 1), stamped at a push, at creation, or at the sample that reads a changed pulled value, and no stored shown-until instant; no visible time taken from the root; and two new methods, `expireAt` and `rendered`, that collect and commit its one pending repaint. Still never hides a datum. |
| `extensions/jefferson/data/session-data-feed.ts` | The feed: opens the notice subscriptions on the gate the read computes or through `openNotice` when a late bind names `$notice`, and releases them with its other subscriptions; takes no visible time. |

`extensions/jefferson/components/row/row-renderer.ts` and `.../row/width-plan.ts` are **verified, not
rewritten**: fill is still decided from the parsed format of the state in force, and the piece's text
is still resolved per sample, so a hidden piece returns its columns with no change there. If the fill
answer moves into the inspector, one call site in each changes name and nothing else.

### Tests

- **`tests/format.test.ts`:** its case “inherited object properties are unknown format variables”
  (`:222-226`) takes the new unknown-name sentence; a namespaced inherited name is the registry's
  own-key test in `tests/registration.test.ts`, because a name in a registered extension's namespace
  is never the parse's to refuse (D12).
  - resolving `$model $timed(notice, 8)` returns the instant 8000 ms past the notice's change while the
    piece shows, and no instant at or after it;
  - the existing `resolveFormat` assertions there, and the one at `tests/row-renderer.test.ts:492`, read
    `.text`.
- **`tests/jefferson.test.ts`, the export pin:** its rows follow every file and export this change adds,
  moves or removes, including `components/variables/*` and `compact-count.ts`'s new path.
- **`tests/timed.test.ts`:** the timed visual's new inputs (D11 point 2). It pins
  `expiresAt(1_000, 8)` as `9_000`, and that `timed` hides at exactly `expiresAt`'s instant.
- **`tests/notice.test.ts`:** its `compactCount` import follows the move to `components/variables/`.
- **`tests/session-data-store.test.ts`:** last-change instants, `expireAt` and `rendered`'s
  collect-and-commit, and the still-held expired notice. It replaces its `shownUntil` and
  `noticeSeconds` assertions. One test covers the store's own copy of a pulled reading, and it goes
  red on a store that keeps the host's map as the previous value:
  - Create a store with `createSessionDataStore`, an injected `now`, and `readStatusesFrom(() =>
    statuses)` over one `Map([["job", "running"]])`, and sample at `now` 0.
  - Call `statuses.set("job", "done")` on that same Map, advance `now` to 60 000 and sample. Assert
    the sample's statuses instant is 60 000.
  - Sample again at 61 000 with no change. Assert the instant stays 60 000.
- **`tests/session-data-feed.test.ts`:** the parsed-formats gate and `openNotice`'s late open. It
  replaces `noticeSeconds` and the name-keyed gate.
- **`tests/fixtures/sample-provider/reserved.mts`:** rewritten to the new declaration shape; the packaging
  step still finds its TS2344 (`ci.yml:110-117`).
- **New `tests/fixtures/sample-provider/spelling.mts`, added to
  `tests/fixtures/sample-provider/tsconfig.json`'s `include` beside `provider.mts`.** Not the root
  `tsconfig.json`, whose `include` names only `extensions/**/*.ts` and `tests/**/*.ts`.
  - It holds two declarations, `Registration<"sample-provider">` and `Registration<"Sample Provider">`.
    Each has its `// @ts-expect-error` on the line directly above its `extension:` property, where the
    error lands. A directive above a multi-line declaration is reported unused (measured).
  - It holds one `Registration<"sample_provider">` that compiles.
  - `tsconfig.reserved.json` keeps its own `include`, so the reserved compile still reads `reserved.mts`
    alone (measured).
  - The packaging step's `tsc -p "$tmp/provider/tsconfig.json"` (`ci.yml:106`) compiles it against the
    packed contract and is M31's proof. Removing the check leaves both directives unused (TS2578) and
    fails the step (measured). `ci.yml` is unchanged.
- **`tests/registration.test.ts`, beside C5:** it posts a registration with
  `variables: { saved: { text, foreground: () => "accent" } }` before `h.start`, then sets
  `payload.variables.saved.foreground = 5` and adds `payload.variables.extra`. It asserts the posted
  render, no notification, and that a format naming `$taiknr.extra` is refused as
  `unknown-provider-name`, so it goes red on a by-reference copy: the vet would then see `foreground`
  as 5 and refuse the variable.
- **`tests/configuration.test.ts`:** the notice hook fires only for a placed instrument. Each case
  reads a document, then calls the helper registry's `accept` for `taiknr` with a declaration
  `savings`:
  - `{"rows": [["model"]], "instruments": {"taiknr.savings": {"format": "$timed(notice, 8)"}}}`
    leaves the helper's `noticeNamed` count at 0.
  - The same document with a row placing `taiknr.savings` leaves it at 1.
  - The session harness cannot carry this: its `subscriptions` is a slice taken at `session_start`
    (`tests/session-harness.ts:183-185`), so a late subscription never shows there.
- **New `tests/footer-setup.test.ts`:** the commit wiring, through real collaborators.
  - **Setup.** A store from `createSessionDataStore`, with an injected `now` and a `schedule` that
    records each callback and delay. The rows are read through `readConfiguration` with
    `tests/configuration-source.ts`, from a document whose only row places `llm` with the format
    `$timed(model, 5)`, with `expireAt` wired to the store's. `installFooter` is given a `ui` whose
    `setFooter` captures the factory, as `tests/session-harness.ts:163-166` does, and the store's
    `sample` and `rendered`.
  - **Assertions.**
    1. After one render, exactly one callback is scheduled, 5000 ms out.
    2. With `now` advanced 5000 ms and that callback run, exactly one repaint is requested.
    3. A render after the piece hid schedules nothing.
  - **What it catches.** It goes red when `footer-setup.ts` never calls `rendered()`, or calls it before
    `footer.render(width)`.
  - **What it leaves out.** The session harness cannot drive the instant: Node's mock timers do not
    mock `performance.now()` (measured). “Never in a `finally`” has no real input that reaches a
    throwing render, so the implementation gate checks it in code.

The test for D15 posts a registration's old declaration shape through the real
`createRegistrationListener` after `receiveTheme`, and asserts the `retired-member` sentence.

Modified helpers, because each encodes an assumption this change removes: `tests/configuration-
source.ts` carries a notice gate keyed by name and gains a `noticeNamed` member that counts its calls,
returned beside `reported`; `tests/shipped-instrument.ts` resolves only `jefferson.default.<bare>`.

### Docs and records

The docs pass, not this design, writes them; the record each sentence goes to is decided here.
`README.md`, `docs/instruments.md` (the seventeen-name table), `docs/configuration.md` (the `$bar` and
threshold examples), `docs/formats.md`, `docs/notices.md`, `AGENTS.md` (“Adding a notice kind”, whose
`FORMATS` step now lands in `components/variables/notice.ts`, and “Adding an instrument”, which gains
the variable files), the extension-author guide, `docs/extension-authors.md`, and `ARCHITECTURE.md`,
whose parts that change are:

- the source tree's `shipped.ts` line;
- the Startup, Data feed, Store, Configuration, Instrument and Thresholds paragraphs;
- the Visuals paragraph and the timed-visual paragraph;
- “Import direction”, which gains `components/variables/`.

ADRs: the five new ones and the amendments D17 lists.

### Import direction after this change

These bullets restate each home this change touches; `ARCHITECTURE.md`'s “Import direction” stands for
every other file:

- `format.ts` imports the **types** of `components/variables/`, `components/instruments/` and `data/`,
  and the **values** of `components/visuals/` (it draws the bar and applies the timed piece).
- `components/variables/` imports host packages, the published **types** of `instrument-contract.ts` (as
  `components/instruments/instrument.ts:8` does today), the **types** of `data/`, and its own directory
  (`compact-count.ts`), and no other file of this package. It never imports `format.ts`,
  `configuration.ts` or the registry. The host types it needs are `ThemeColor` and `Theme`, for the
  thinking level's colour and the foreground member's type, and `stripTerminalSequences`, as `status.ts:2`
  takes it today.
- `components/instruments/` imports the **types** of `components/variables/`, `data/` and the published
  contract, and the pure values of `components/visuals/`; the binding alone also imports the **values**
  of `format.ts` and `thresholds.ts` and the `Fault` type of `faults.ts`, as
  `instrument-binding.ts:4-13` does today.
- `data/` imports no configuration, no format and no registry.
- The wiring files import anything; nothing imports them for a value except `startup.ts`.

## Decisions

Each decision names the ruling it carries forward. `R1`–`R8` are `michael-orientation.md` §1's labels
for Joel's rulings; `S1`–`S13` are its §5 settled items; `T1`–`T15` its §3 traps; `M1`–`M37` and
`DEC-n` are `michael-council-rulings.md` and PR #26.

### D1. The set is passed in, never held by a declaration (O1's contract half; M20)

`format.ts`'s parse and resolve take a variable lookup as a value, exactly as they take a declaration
today. Only the lookup's **type** lives in a file `format.ts` may import, which is why D2 puts it under
`components/variables/`. One lookup serves every set: Jefferson's own set reaches the registry in
Jefferson's own registration payload (D9), so the registry is the single place a name is answered from.

*Alternatives.* A declaration that holds the set by reference is refused by M20: it is still a
declaration carrying variables, and it would pass a source-inspection test while defeating it.
A static import of Jefferson's set into `format.ts` is refused for the same reason a second path for
shipped instruments was refused on 2026-11-15: the shipped ones are built like custom ones (R8), and a
private path would be exactly the second table of names the `statusline` requirement forbids.

### D2. The shared set's source home (O1)

`extensions/jefferson/components/variables/`: `variable.ts` for the model, and one file per datum group
beside it. The reasons are in Module & File Placement, and they are the whole of O1's answer.

What this obliges: four `extension-source-layout` requirements — “The source tree has the ruled
homes”, “A grouping directory this change adds has a stated rule”, “Each shipped instrument has its
own source file” and “Imports between the homes run one way” — are MODIFIED in that delta, now that
this answer exists.
This design gives them their content: `components/variables/` is a grouping directory whose rule is the
table above, one datum group per file, plus `compact-count.ts`, the count formatter two of them share,
and never an instrument; the instruments keep one file each under `components/instruments/`; and the
set is assembled in `shipped.ts`, which is the one place that lists what Jefferson registers.

*Alternative.* Declarations beside the data they read, in `data/`.
Refused for the reasons in Module & File Placement, and because the composed set's kind texts are the
user's wording — configuration, which the data home must not read.

### D3. The variable's shape, and the reading it hands out (O2)

| Member | What it is | Why it is there |
|---|---|---|
| `text: (readings) => string \| undefined` | The name's text, unrounded and already formatted | Today's resolver; `undefined` is unknown, which blanks a format that names it (ADR 0020), except a variable the format names only inside `$timed(...)` (D11). A composed variable carries none, so the two halves of D4's union are exclusive |
| `forms?: Record<name, resolver>` | Named ways of showing the datum | ADR 0010's decision stands; only where the forms hang moves here from the instrument |
| `foreground?: (value: string, theme: Theme) => ThemeColor \| undefined` | The colour the datum owns, chosen from the text the variable arrived as | M22: the foreground belongs to the variable, so `$thinking` takes the level's colour in any instrument |
| `number?: (readings) => number \| null \| undefined` | The number a bar may draw, unrounded | M19: nine names carry one; the bar reads this and never the text (T5) |
| `changedAt?: (readings) => number \| undefined` | The instant the datum's value last changed | `$timed` counts from it. Every Jefferson variable carries one, from the reading D11 point 1 names. A provider's carries none (S10), so the format language refuses timing one (D13) |
| `composed?: ComposedSet` | The kinds `$notice` composes: its `select`, its `values`, and one default `formats` text per kind. A composed variable carries no `text`, `forms` or `number` (D4's union); its value is the kind `select` chooses, composed from `values` by that kind's text | ADR 0012's two sets stay separate; the set moves to the variable (M5), and D18 keeps each kind's default text in the variable's own file. It is unknown when `select` answers no kind the set carries, or the kind's text composes to nothing (`instrument-binding.ts:430-441` today) |

No member carries a boolean: the spinner card, which owns `$working`, decides whether a variable
carries one (`michael-orientation.md` §2), and an optional member it adds leaves every registration
written to this contract valid. The shape does not change.

`value` is the text the variable arrived as: its own text, or the form's, before any modifier. The
member is the internal shape that exists today (`instrument.ts:36`); the published one drops the theme.
It is called once per piece per render, and only for a piece the format does not colour, as
`format.ts:316-321` does today, so nothing is cached across a change of level or theme and ADR 0021's
precedence stands. `$thinking`'s member is `level => THINKING_FG[level]`, which needs no theme;
`$notice`'s is `() => "warning"`.

The reading a format resolves is looked up by full name, so no resolver is handed a declaration. Its
internal type is D4's one generic contract shape with the theme put back and the instant added:

```ts
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type InternalVariable = DistributiveOmit<ContractVariable<Readings>, "foreground"> & {
  foreground?: (value: string, theme: Theme) => ThemeColor | undefined;
  changedAt?: (readings: Readings) => number | undefined;
};
```

Its members are the ones `components/instruments/instrument.ts:8`, `:30-36` carries today, and
`DistributiveOmit` keeps each half of D4's union, where a plain `Omit` would keep only the members the
two halves share. A provider's variables are D4's `ContractVariable`, resolved over that provider's
own fields and no other reading
(`instrument-registration`, “A provider's resolver reads only its own declared fields”, which stays
true), with one exception: the published `foreground` receives only the text, as `variableFg` is
published today (`instrument-contract.ts:46`), so pi's types never enter a provider's compile. Its
function receives only that text and never readings, so it still sees only its own data. `adaptProvidedVariables` in
`instrument-binding.ts` turns it into the member above: it guards the call, checks the token with
`foregroundCheck(theme)`, and a bad token is D13's `bad-colour` fault, yielding `undefined` — the
branch at `instrument-binding.ts:239-259`, moved from the declaration to the variable and named in
Module & File Placement.

### D4. The registration contract (M16, M31, M36; the typed example C6 asked for)

The members are these; the spellings follow `instrument-contract.ts` and
`components/instruments/instrument.ts`, and this is where the shapes are pinned. One generic contract
shape is instantiated over `ReadingsView` for a provider and over `Readings` internally
(`components/instruments/instrument.ts:8`, `:30-36`), so the member list is stated once.

```ts
// Published, types only, at extensions/jefferson/instrument-contract.ts
type ComposedSet<R> = {
  select: (readings: R) => string | undefined;
  values: Readonly<Record<string, (readings: R) => string | undefined>>;
  formats: Readonly<Record<string, string>>; // one default text per kind (D18)
};
type ContractVariable<R> = { foreground?: (value: string) => string | undefined } & (
  | { text: (readings: R) => string | undefined;
      forms?: Readonly<Record<string, (readings: R) => string | undefined>>;
      number?: (readings: R) => number | null | undefined;
      composed?: never }
  | { composed: ComposedSet<R>; text?: never; forms?: never; number?: never }
);
type VariableDeclaration = ContractVariable<ReadingsView>;

type ProvidedDeclaration = {
  name: string;                            // any string; registered as <extension>.<name>
  defaultFormat: string;                   // spells its own variables with its namespace
  defaultLabel?: string;                   // M16: kept
  fills?: boolean;                         // M16: kept, as `blank` has it
  options?: readonly ("formats" | "thresholds" | "fill")[]; // the keys it opts in to; D8 checks them
};

type NameCharacter = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i" | "j" | "k" | "l" | "m"
  | "n" | "o" | "p" | "q" | "r" | "s" | "t" | "u" | "v" | "w" | "x" | "y" | "z"
  | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "J" | "K" | "L" | "M"
  | "N" | "O" | "P" | "Q" | "R" | "S" | "T" | "U" | "V" | "W" | "X" | "Y" | "Z"
  | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "_";
type Spellable<Name> = Name extends "" ? true
  : Name extends `${infer Head}${infer Rest}` ? Head extends NameCharacter ? Spellable<Rest> : false
  : false;
type SpelledExtension<Extension> = string extends Extension ? Extension
  : [Extension] extends [""] ? never : Spellable<Extension> extends true ? Extension : never;
type Registration<Extension extends ProviderExtension<Extension>> = {
  extension: SpelledExtension<Extension>;  // a literal outside [A-Za-z0-9_]+ resolves to never (M31)
  fields?: Readonly<Record<string, FieldType>>; // unchanged from today
  variables?: Readonly<Record<string, VariableDeclaration>>; // once for the extension (M13)
  instruments: readonly ProvidedDeclaration[]; // one declaration per instrument
};
```

`ReservedExtension` and `ProviderExtension` stay exactly as `instrument-contract.ts:56-65` has them.

The `instruments` block the acceptance case writes, beside rows spelled exactly as they are today
(`{instrument, align}` per row's key, unchanged by this change):

```json
{
  "instruments": {
    "llm": { "label": "", "format": "$model via|dim $provider 🤔 $thinking|capitalize" },
    "thinking": { "label": "🤔 " },
    "context": { "label": "", "format": "$contextPercent $bar(contextPercent)" }
  }
}
```

A complete document with rows belongs in the docs pass (M36); the shapes above are what it has to fit.

Four things beside the shapes:

- **`variables` is optional.** D9's rule fixes the set at the extension's first accepted registration
  (M13); the type carries only that optionality, and D9 keeps the rule.
- **`fields` is unchanged from today:** optional, and `FieldType`-valued.
- **A provider's variable carries no `changedAt`** (S10, and the Open Question on `$timed` over a
  provider's variable), so `ContractVariable` has no such member.
- **`Registration<string>` compiles,** so the runtime refusal is the only check when an extension's name
  arrives as a plain string, as the guide states (M31).

The compiling example, a first registration and a later one, both `Registration<"taiknr">`:

```ts
const first: Registration<"taiknr"> = {
  extension: "taiknr",
  fields: { saved: "number" },
  variables: {
    saved: {
      text: (r) => typeof r["saved"] === "number" ? String(r["saved"]) : undefined,
      number: (r) => typeof r["saved"] === "number" ? r["saved"] : undefined,
    },
  },
  instruments: [{ name: "savings", defaultFormat: "$taiknr.saved" }],
};
const later: Registration<"taiknr"> = { // no `variables`: accepted, and D9's rule keeps the first set
  extension: "taiknr",
  instruments: [{ name: "recall", defaultFormat: "$taiknr.saved" }],
};
```

A field taiknr has not reported reads `undefined`, so that variable's text is unknown and the
instrument blanks, as “A resolver that returns nothing” says. Both functions read the field with
bracket access because the published fixture compiles under `noPropertyAccessFromIndexSignature`
(measured: `r.saved` fails with TS4111).

The compile-time check's proof is the two fixtures the Tests section names: `spelling.mts`, whose two
unspellable names fail behind `@ts-expect-error`, and `reserved.mts`, whose name under `jefferson.` the
packaging step requires to fail with TS2344.

`R8`'s point made explicit: every member a Jefferson instrument's declaration keeps is a member a
provided one may keep, and nothing a provider writes is a variable on its declaration.

### D5. What a provider's default format may name (O3)

Its own variables, spelled with its namespace, and Jefferson's bare names. A name in **another**
extension's namespace is refused at registration with one warning naming the instrument and the name.

That refusal is D13's `foreign-namespace` row, and it applies whether or not `<other>` has registered.

The reason is the delta's own requirement that a default format is checked against the theme “when it
registers”: that check runs at arrival, synchronously, and a second namespace cannot be classified then
because the other extension may not be there yet (`instrument-binding.ts:289`; the load-order rule).
The alternative — holding the provider's instrument until the other extension registers — was refused
because it puts a provider's own instrument behind a third party's arrival, which is the coupling J1(b)
and the load-order invariant exist to prevent. A user still composes across providers, in their own
instrument, where the check is the delayed one D12 describes.

### D6. One bar variable per instrument, found once at bind (O5; M6, S9)

An instrument has at most one distinct `$bar(name)` argument across an instrument's formats (D8). A
second distinct argument rejects the document, or refuses that provided instrument alone — one
predicate, two channels, which is why it lives in `format.ts`'s inspector (D8) rather than twice.

The binding finds the argument from all the instrument's parsed formats **at bind**, never from the
state in force, so the choice is not circular; PR #26 DEC-6's one slot per instrument per sample reads
that argument, and DEC-8's read rule is re-based on it: read the slot when the format of the state in
force draws the bar, or when an honoured threshold changes a key other than `fill`.

*Alternatives.* Reading the bar variable from the top-level format only would refuse the accepted
shape whose only bar is in a threshold's format. Choosing the state first and then finding its bar
would reintroduce the circularity C1 found.

### D7. The clamp has one home, and the drawing never sees `NaN` (M2, T6)

`components/visuals/bar.ts` exports one pure function that turns a reading into the number a bar draws
(`NaN` and non-numbers to 0, below 0 to 0, above 100 to 100), beside the drawing, which takes that
number and nothing else. `instrument-binding.ts` calls it: it reads the instrument's one slot per
sample, normalises once, and hands the same number to both readers — `thresholds.ts` choosing the
state, and the format resolution that draws the bar. So `drawBar` never sees `NaN`, and the two
readers cannot disagree about a reading.

Putting it in `bar.ts` is what makes one home possible: the binding may import it, the drawing stays
where the `extension-source-layout` requirement puts it, and no reader has to reach into another
reader's file. The spec states the rule once (M26); this is its source home.

*Alternatives.* Clamping inside `drawBar` keeps the two clamps that disagree below zero today (measured:
`stateAt(-5)` picks the top level while `drawBar(-5)` draws nothing). A new file for one function fails
zoom-out §3's third-repeat test, and the shape needs no new file.

### D8. Options follow the parsed formats, and one inspector answers both questions (M7, O6)

**An instrument's formats is one term, defined here and used by every other decision.** It means the
format of each bound state: that state's own written format, else the top level's written format, else
the declaration's default format. `instrument-binding.ts:352` resolves a state's segments that way
today, and `:386-389` with `thresholds.ts:54-61` layers each threshold over the top level the same way.
The term narrows M6's “for a provided instrument, its default format” to the case where the document
writes no format over it — Michael's revision, made when he resolved zoom-out finding ZO-3 at Design
Review Stage 1 (`design-review-1-zoom-out.md`), and M6 is otherwise unchanged — so a user's
`$bar(contextPercent)` written over a provider's default `$bar(taiknr.pct)` is one bar and not two, and
a default that renders in no state decides no option.

**What the inspector reports.** `format.ts` gains one exported, pure inspector over an instrument's
formats that answers: every variable they name, by full name; which bar variable they name; which
composed variable they name; and whether they draw a bar at all. The list it reports is the one
definition of “the formats name a variable”: every `$name`, every `$bar(name)` argument and every
`$timed(name, seconds)` argument. The bar variable is the `$bar` argument in it, and the composed
variable is found anywhere in it, so the `notice` instrument's default `$timed(notice, 10)` names the
composed `$notice` and still renders its kinds' texts. It is the single home for three rules — two bar
variables refused, two composed variables refused, and whether `thresholds`, `fill` and `formats` have
what they need. Whether a name in an extension's namespace is composed comes from that extension's
registration, so the composed answer for one, and the rules that turn on it, are D12's check's.

**Who may write a key.** `configuration.ts` allows a key when the declaration offers it and the
inspector supports it. The offer is checked first, and it is one policy for both kinds of instrument:

- Every shipped declaration, and every definition the read builds, offers `format`, `style` and `label`
  plus all three conditional keys, so the parse alone decides which of `thresholds`, `fill` and
  `formats` the document may write. That is one constant in `components/instruments/instrument.ts`
  beside `FOUNDATIONAL_OPTIONS`.
- A provided declaration offers `format`, `style` and `label` plus only the conditional keys its
  `options` names: the opt-in (M7, S9).
- A key the declaration does not offer gets today's unknown-option sentence: the document is rejected
  for Jefferson's own and for a custom instrument (`configuration.ts:452`), and the provided instrument
  alone is refused (J1(b)).
- A key offered but unsupported is D13's `option-without-format`: `thresholds` and `fill` need a drawn
  bar, and `formats` needs a composed variable.

The reader therefore parses an instrument's formats **before** it checks the instrument's keys
(`configuration.ts:449-455` today does the reverse — T12).

**What a registration may name.** A provided declaration is accepted whatever it names in `options` of
`thresholds`, `fill` and `formats`, because those follow the parse: the refusal for naming
`thresholds` without a bar is retired. A name Jefferson does not implement, `seconds` included, is
still refused at registration, and the user's document is what gets refused for writing an option the
parse does not support.

*Alternative.* Deriving the options from a declaration member, as `bar` did, is refused: after this
change no declaration carries one (M7).

### D9. Jefferson's own set is a payload, and the registry is the one lookup (M20, M13)

`shipped.ts` exports Jefferson's registration payload — the shared set assembled from
`components/variables/` plus `SHIPPED`'s declarations — and `startup.ts` posts it on
`jefferson:registration`, as `AGENTS.md` says the list is posted today. `registration.ts` therefore
holds each extension's variable set keyed by extension name, beside the instruments it keys by full
name. A name resolves by its namespace, with a bare name resolving under `jefferson`: `$model` is
`jefferson`'s `model`, and `$taiknr.saved` is `taiknr`'s `saved`. A name's answer never depends on
which file asked, and `isProvidedName` never judges a variable's key. Every step of the lookup — the
namespace, the variable, a form, and a composed set's kind and value — answers own keys only
(`Object.hasOwn`, as `format.ts:81-82`, `:107` and `:113` do today), so `$constructor` and
`$taiknr.constructor` are unknown names, never `Object.prototype` members.

**The order inside `accept`.** `accept(extension, variables, declarations)` commits these before it runs
any watch: the `registered` mark; the extension's variable set; every declaration. Only then does it run
those declarations' name watches and then the extension's namespace watches. Today's loop runs each
name's watch as that declaration is stored (`registration.ts:51-58`), and under this change that would
check a format before its variables exist.

An extension's variables are fixed by its **first accepted registration**; the first-registration rule
reads `hasRegistration(extension)`, so a registration that carries `variables` is refused whole with
one warning naming the extension when that extension already has an accepted registration this session,
and one without them may still add instruments and fields under today's rules (M13). A first
registration without `variables` fixes an empty set, so an extension's variables come with its first
registration. That is what lets D12's delayed check finish. `clearProvided` drops every set except
`jefferson`'s, together with its `registered` mark, as it drops a provider's instruments today
(`registration.ts:72-80`), so a provider's re-registration in the next session carries its variables
again and is accepted, and Jefferson's set, posted once per factory, survives every shutdown.

### D10. The notice gate is computed by the read, from parsed formats (M3, T8)

`configuration.ts` computes, over the formats of every placed instrument the read binds (the term D8
defines, shipped, custom or provided), whether any of them can name `$notice` — that is, whether D8's
list, for any placed instrument, holds `notice` — and hands that one answer to
`data/session-data-feed.ts`. `session-data-feed.ts` subscribes to the notice events while that answer
is true; nothing keys on an instrument's name, and with no such format the extension subscribes to
nothing, scans no entries and takes no visible time from the root. The gate reaches only the notice
subscriptions and the entry scan: the store's pending repaint is D11's and never reads this answer, so
a format naming no `$notice` still repaints when its own timed piece's time runs out. A held instrument,
and a provided one that has not registered, is not bound at the read, so it opens the path only through
the hook below, when it binds.

**Two late binds, and the hook that answers them.** A placed instrument can bind after the read in two
ways: a held instrument, when its namespace registers (D12), and a provided one, when its own name
registers. Both run in `configuration.ts`'s watch callbacks, and after binding an instrument that at
least one row places, one with a holder, whose D8 list holds `notice`, the callback calls
`noticeNamed()`, a member `ConfigurationSource` gains. A name only the `instruments` block configures
binds with no holder (`configuration.ts:656-661`), and so does a definition no row places, so neither
opens the notice path.
`startup.ts` supplies `noticeNamed` late-bound to the live feed's `openNotice`, as it supplies
`repaint` and `expireAt`; the read and `feedSessionData` run in one synchronous `session_start` handler
(`startup.ts:130-145`), so no watch fires between them and no call can be dropped. `openNotice()`
subscribes `message_end`, `session_compact` and `session_tree` once, does nothing when they are already
subscribed or after the release, and its subscriptions join the feed's one release. The read's own
answer opens them at creation the same way.

Within a session nothing unbinds a placed instrument, so the subscriptions close only with the release.
That is M3's “must not leave a `$notice` it names silently dead” clause made concrete: the gate is a
function of the placed formats in force, and a registration changes what is in force.

*Alternative.* Detecting `$notice` in the raw text with a substring search was refused: a `$notice`
inside an escaped literal or as a modifier's name would open the path, and the parsed form is free.

### D11. A timed piece, and how its expiry reaches the timer (O4's remainder; Joel's 2026-11-30 answer)

Three facts make the piece work, and each has one home:

1. **The instant.** The store holds one last-change instant for each reading it keeps: provider, model,
   thinking level, branch, session name, working directory, home directory and the statuses; each of the
   context usage's three numbers, tokens, window and percent; each of the totals' five numbers, input,
   output, cache read, cache write and cost; and the notice. It hands each instant out on every sample
   beside `sampledAt`, read once per render, and it never hides a datum: it holds it until a newer one
   replaces it.
   - **What the instant is.** A reading's instant is when the store first held its current value, an
     unknown value included. A value already there when the store is created is stamped at creation, the
     same unknown-to-known change a notice's arrival is.
   - **How `Readings` carries them.** `Readings` carries them as
     `readonly instants: Readonly<Record<InstantName, number>>`, where `InstantName` is
     `provider | model | thinkingLevel | cwd | home | branch | sessionName | statuses | contextTokens |
     contextWindow | contextPercent | inputTokens | outputTokens | cacheReadTokens | cacheWriteTokens |
     cost | notice`; every key holds a number in every sample, because a value already there at creation
     is stamped then. A disposed store's sample carries every instant as 0, beside its `sampledAt`
     `undefined`, because a released store holds no reading.
   - **How each kind is stamped.** A pushed reading is stamped by its push handler when the value
     differs. A pulled reading — the context usage, the statuses (key and text), and the totals once
     rescanned — is compared by value each time `sample()` reads it, never by object identity, and
     stamped with that sample's `sampledAt` when it differs, so the change is seen at the first sample
     that reads it. The previous value a pulled reading is compared against is the store's own copy,
     taken at the sample that read it, and never a host object. For the statuses it is the
     `[key, text]` pairs in key order, copied out of the host's map, because pi hands out one live
     `Map` and changes it in place (`footer-data-provider.js:118-137`), so a map held as the previous
     value always equals the current one. For the context usage and the totals it is their numbers.
     The sample itself still holds the host's map raw (`session-data-store.ts:162-163`), because a
     render reads it synchronously. The notice is stamped on every arrival, an identical text
     included. No timer reads anything, so stamping is not polling.
   - **What each variable reads.** Every Jefferson variable's `changedAt` reads the instant of the reading
     it shows; `$totalTokens` reads the latest of its four counts, and `$path` the later of its two
     directories. A provider's variable carries none (S10).
2. **The decision.** `components/visuals/timed.ts` exports two pure functions, and holds no time and
   reads no clock (ADR 0011):
   - `expiresAt(changedAt, seconds)` returns `changedAt + seconds * 1_000`, because the clock's
     instants are milliseconds (`startup.ts:144`; `session-data-store.ts:137`).
   - `timed(text, changedAt, seconds, sampledAt)` shows the text while
     `sampledAt < expiresAt(changedAt, seconds)`, and hands out `undefined` at or after that instant,
     or when an instant is missing.

   `expiresAt` is the one place the hide instant is computed.
3. **The repaint.** Rendering is the only thing that schedules, and no path polls. Two calls carry it,
   because the binding is created before the store exists.
   - **Collect.** `format.ts`'s resolution returns `{ text, expiries }`. `expiries` holds, for each timed
     piece it showed (one for which `timed()` handed out text), the instant `expiresAt(changedAt, seconds)`
     returns, and is empty whenever `text` is `""`. The binding passes each instant to `expireAt` and
     compares nothing, so `timed()` is the one place a piece is judged showing, and `expiresAt` the one
     place its instant is computed.
     `ConfigurationSource` gains `expireAt`, and `startup.ts` supplies it late-bound to the live store,
     as it supplies `repaint` (`startup.ts:29-36`), because the read runs before the store is created
     (`startup.ts:130-145`); `configuration.ts` hands it to both `instrumentBindings` calls (`:637`,
     `:709`). The store keeps the earliest instant collected since the last commit.
   - **Commit.** `footer-setup.ts`'s `render` calls the store's `rendered()` after `footer.render(width)`
     returns — the one place a footer render begins and ends (`footer-setup.ts:30`). `installFooter`
     takes `rendered` beside `sample`, and `startup.ts` passes the store's. `rendered()` cancels the one
     pending callback, arms one for the earliest collected instant (none when nothing was collected),
     and empties the collection. A fired callback keeps `armExpiry`'s rule
     (`session-data-store.ts:118-131`): early, it re-arms for the time left; otherwise it requests one
     repaint. `rendered()` runs only after `footer.render(width)` returns, never in a `finally`: if a
     render throws, the previous callback stays armed, so a showing piece keeps its repaint, and the
     instants that render collected cost at most one early repaint at the next commit.
   - **Not at `sample()`.** `turnEnded` (`session-data-store.ts:219`) and `createFooter`'s construction
     (`row-renderer.ts:35`) both sample without rendering, so neither may touch the pending repaint: a
     turn ending with no change would otherwise drop a showing piece's repaint, and an idle session
     would leave the notice on screen.
   - **Disposal.** Release cancels the pending callback, as today.

   The one pending repaint serves every showing timed piece, whatever variable it names, and it does not
   depend on D10's gate: a format whose only timed piece is `$timed(model, 5)` requests its one repaint
   at that instant while no notice event is subscribed, and while no piece shows the store holds no
   pending repaint, because a render that collected nothing cancels it.

**A timed segment, and what a hidden piece takes with it.** A variable the format names only inside
`$timed(...)` never blanks the instrument. The segment renders nothing while that variable is unknown,
while it carries no instant, and once it is past its instant. Every other named variable still blanks
under ADR 0020, `$bar(x)`'s variable included (M2). While it shows, the segment hands out the
variable's text, or the form its chain names, under that chain, coloured as “The colour a format names
is the strongest colour” orders it. `format.ts` reads a `|name` after `)` exactly as after the variable
it names (form, then Jefferson's names, then a theme colour; ADR 0021). The binding tells the resolution
which leading segment is the label it prepended (`instrument-binding.ts:356-359`), so the label stays
out of the two rules below.

- **(a) Edge whitespace.** Whitespace a hidden piece leaves at the start or end of the format's content
  does not render, as a written format's outer whitespace does not (ADR 0006). Whitespace a hidden piece
  leaves between two pieces that render stays as written.
- **(b) Only hidden pieces.** When the format's content holds a timed piece, and every piece of it that
  is not whitespace is a timed piece that hid this render, the resolution returns `""`. The label and
  its gap go too: `$timed(notice, 10)` alone renders `""`, with no label, before any notice, after a
  session is replaced, and past its instant alike. Any other format keeps its label whatever its pieces
  render, because the binding decides the gap from the segments (`instrument-binding.ts:356-359`). So a
  known empty variable, or a bar drawn at no width, leaves the label as today: `path` at working
  directory `/` renders `Path: ` (measured). A format written empty keeps its label.
- **Today's wrap goes.** The whole-text `timed()` wrap (`instrument-binding.ts:452-454`) is removed.
- **The tests.** The `notice` default renders `""`, not `Notice: `, at its tenth second, and `llm` with
  the label `LLM:` and the format `$model $timed(notice, 8)` renders exactly `LLM: claude-opus-4` past
  the instant. Two more: `notice`'s default renders `""` before any notice arrives, and `llm`, with the
  label `LLM:` and the format `$model $timed(notice, 8)`, renders exactly `LLM: claude-opus-4` before
  any notice arrives. A third: `path` at working directory `/` renders `Path: `, its label and gap, as
  today.

*Alternatives.* A timer per piece multiplies what the store holds for a behaviour nobody asked for
(c). Re-deriving the instant in the instrument is what `notice.ts`'s `shownUntil` did, and it is why
only the `notice` instrument hid anything (CB-04).

*The store-side timer.* The read could hand the store the seconds its placed formats write for each
variable, and the store could arm one timer at the earliest change plus seconds whenever it stamps one.
Refused on four counts: the data home would take configuration-derived numbers, which the
`session-data-store` delta forbids; the store would have to map a variable's name to the reading its
instant comes from, a vocabulary D2 keeps out of `data/`; every late bind (D10, D12) would have to
re-hand the store its seconds; and it would arm repaints for pieces no state in force draws.
Collect-and-commit needs none of these, because the render already knows which pieces show.

### D12. The provider lifecycle, and the trigger for the delayed check (M11, O8)

One rule, for every instrument whose D8 list holds a variable of an extension's namespace — `$ext.x` or
`$bar(ext.x)` — and for every instrument that writes a `|name` after `$ext.x`. The trigger has a home:
`registration.ts` keeps watches keyed by **extension name**, and the read registers one watch per
namespace in that list that has not registered. A registration notifies its namespace's watchers, and a
held instrument's check runs when the last key it waits on arrives (the join below); on a pass the
instrument binds and `startup.ts` requests the one repaint that shows it. One function in
`configuration.ts`, beside `checkProvidedSettings`, judges an instrument's provider-dependent parts
against the registry's lookup: every `$ext.x`, a `|name` after one, and `$bar(ext.x)`. For an
instrument whose D8 list holds any name in an extension's namespace, it also judges every rule that
turns on whether a name is composed: whether `formats` has a composed variable to key; a second
composed variable; each kind `formats` writes; and each kind text, parsed as a plain format against
that set's `values`. On a fault it refuses that instrument alone, with D13's `unknown-provider-name`,
`second-composed`, `option-without-format` or `settings-formats-kind` row, or
`settings-formats-parse`, which carries the parser's own sentence (D13). A shipped or custom
instrument whose D8 list holds no extension's name keeps those rules at the read, on the document
channel (M11's case 6). A provided instrument's are judged on its own path when the document and its
registration are both in hand, refusing that instrument alone (`configuration.ts:430`, `:665`; M5,
J1(b)). Either way, an instrument whose D8 list holds no extension's name can have only `$notice` as
its composed variable. The read calls it for an instrument none of whose keys is pending, and the join
calls it when the last key arrives, so one check serves both orders (`configuration.ts:430`, `:665`
today).

**What the read's parse does with a pending name.** `format.ts`'s parse takes the lookup, and the
lookup answers a namespaced name in one of three ways: known; unknown; or pending, meaning its
extension has not registered. A pending name is collected rather than refused, and a `|name` after it
is left for the deferred check. Every bare name, every `$jefferson.x`, and every shape D13's
format-language table refuses in the instrument's formats is still judged at the read, on the channel
D13's format-language list gives each path; its kind texts are parsed by the check above. While an
instrument's D8 list holds a pending name, the read checks its `formats` only for shape — an object
whose every kind's text is a string — and holds it raw; the composed rules above wait for the join.

**The join.** A held instrument waits on a set of keys: every namespace its formats name that is
pending at the read, and its own name when it is a provided instrument that has not registered. Its own
name arriving implies its own namespace, because an extension's variables come with its first
registration (D9).

- One callback per key removes that key from the set.
- When the set is empty, that one check runs, once, against the lookup as it then stands. On a pass the
  instrument binds, its holders swap, and `startup.ts` requests the one repaint.
- The startup warning names each namespace still pending, one line per placed instrument and namespace.
- `registration.ts` gains `watchExtension(extension, apply)` for the namespace keys, beside today's
  `watch(name, apply)`. `releaseWatches` drops both.

`$timed` over an extension's variable never reaches this path: the format language refuses it at the
read (D13).

`registration.ts` today keys watches by instrument name (`registration.ts:64-68`), so this is a new key
rather than a new mechanism, and `hasRegistration` already answers whether the set is in hand.

A registration refused as a whole (taiknr's, under this change) never registers, so the instrument stays
held and the startup warning applies beside the refusal's own — M11's case 4. Shutdown clears the
providers and the next `session_start` reads the document afresh.

### D13. Faults: scope, kind, sentence, channel, dedupe (M12, O7)

A variable's fault is recorded **once per session for each extension, variable and kind**, and its
sentence names the extension and the variable. Its scope is the variable's full name with the prefix
`variable:`, so a variable `taiknr.saved` and an instrument named `taiknr.saved` can never share a
ledger key. The instruments that name the variable blank or degrade as the rules say, without a warning
each.

**The channels.** “Document” means `configuration.ts`'s whole-document rejection. “Ledger” means
`faults.ts`'s one-per-scope-and-kind record, whose dedupe is once per session by scope and kind, so a
re-posted refused registration is not reported twice. The ledger opens when startup completes
(`startup.ts:71`), so a fault recorded before then is delivered then, and one recorded later is
delivered at once. A row whose channel names the ledger reaches it by one of two paths: a
registration-time refusal is recorded when the registration is vetted (`registration-listener.ts:353`),
and a provided or held instrument's settings fault arrives through `source.report`
(`configuration.ts:433`, `:654`). A row's “document” branch is the whole-document rejection and records
nothing in the ledger. Only `namespace-unregistered` is “after startup”, the list `startup.ts` prints
beside `UnknownName` when startup completes — and a registration that arrives after startup cannot join a list
already printed.

**The kind strings are final.** The strings in both tables are this design's, and an implementation
neither renames nor merges one.

| Fault | Scope | Kind | Sentence | Channel | Dedupe |
|---|---|---|---|---|---|
| An extension name a format cannot spell | the extension | `unspellable-name` | `<extension>` cannot be written as a namespace | ledger, recorded when the registration is vetted (`registration-listener.ts:353`) | once per session, by scope and kind |
| A variable or form name a format cannot spell | the extension, the name | `unspellable-name` | `<extension>`'s `<what>` `<name>` cannot be written in a format | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| A retired declaration member (the list in `instrument-registration`, “Jefferson reads both messages tolerantly”) | the instrument | `retired-member` | `<instrument>` carries `<member>`, which a declaration no longer has | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| A second registration that carries variables | the extension | `variables-after-first` | `<extension>`'s variables come only with its first registration this session | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| A registration's `variables` that is present and is not a map | the extension | `member-unusable` | registration from "<extension>" carries variables Jefferson cannot use | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| A provider's default format naming another extension's variable (D5) | the instrument | `foreign-namespace` | `<instrument>`'s default format names `$<other>.<name>`; a default format names only `<ext>`'s variables and Jefferson's | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| A variable member Jefferson cannot use: a `text`, `number`, `select`, form, value or `foreground` that is not a function; `forms` or `values` that is not a map of functions; `formats` that is not a map of strings; or a variable that carries both `text` and `composed`, neither, or `composed` beside `forms` or `number` | `variable:<ext>.<name>` | `variable-member-unusable` | `<ext>`'s variable `<name>` carries `<member>` Jefferson cannot use; for the last three, `<ext>`'s variable `<name>` must carry exactly one of text and composed, and a composed variable carries no forms or number | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| A composed variable's kind text that does not parse as a plain format against its set's `values` | `variable:<ext>.<name>` | `unparseable-composed-format` | `<ext>`'s variable `<name>` carries a kind text `"<kind>"` Jefferson cannot parse | ledger, recorded when the registration is vetted | once per session, by scope and kind |
| Two bar variables in one instrument | the instrument | `second-bar` | `<instrument>` draws two bars: `<second>` | document, or ledger for a provided instrument (`configuration.ts:433`, `:654`) | once per session, by scope and kind |
| Two composed variables in one instrument | the instrument | `second-composed` | `<instrument>` names two composed variables: `<second>` | that instrument alone, on the ledger, from D12's check, in either order. Jefferson's only composed variable is `$notice` (D12), so a second is always an extension's | once per session, by scope and kind |
| `thresholds` or `fill` with no drawn bar, or `formats` with no composed variable | the instrument | `option-without-format` | `<instrument>`'s thresholds need a bar; `<instrument>`'s fill needs a bar; `<instrument>`'s formats need a composed variable | `thresholds` and `fill`: document, or ledger for a provided instrument (`configuration.ts:433`, `:654`). `formats`: document for Jefferson's own and custom instruments whose D8 list holds no extension's name; otherwise that instrument alone, on the ledger — a provided instrument once the document and its registration are both in hand (`configuration.ts:430`, `:665`), any other from D12's check, in either order | once per session, by scope and kind |
| A `formats` kind its composed variable does not carry | the instrument | `settings-formats-kind` | `<instrument>`'s formats names a kind `$<composed>` does not carry: `"<kind>"` | `formats`: document for Jefferson's own and custom instruments whose D8 list holds no extension's name; otherwise that instrument alone, on the ledger — a provided instrument once the document and its registration are both in hand (`configuration.ts:430`, `:665`), any other from D12's check, in either order | once per session, by scope and kind |
| An unknown provider variable or `\|name` | the instrument | `unknown-provider-name` | `<instrument>` names `$<ext>.<name>`, which `<ext>` does not provide; `<instrument>` puts `\|<name>` after `$<ext>.<variable>`, which is no form `<ext>` declares for it, no modifier and no colour of the theme | ledger | once per session, by scope and kind |
| A namespace still unregistered when startup completes | the instrument | `namespace-unregistered` | `<instrument>` names `<ext>`, which has not registered | after startup, in the list beside `UnknownName` | once per placed instrument and namespace |
| A provider variable's resolver, form, colour, number, select or composed value that faults | `variable:<ext>.<name>` | `throw`, `wrong-type`, `promise`, `bad-colour` | `<ext>`'s variable `<name>` threw; `<ext>`'s variable `<name>` returned a promise; `<ext>`'s variable `<name>` returned `<what>`, where `<declared>` is declared; `<ext>`'s variable `<name>` named `<token>`, which the theme does not have | ledger | once per session, by scope and kind |
| A custom definition refused for a fault that depends on a provider | the instrument's full name | the fault's own kind | the sentence above, naming the instrument | ledger, plus `reading.refused` | once per session, by scope and kind |
| A render that throws past a provider variable's guard (a returned object whose `then` getter throws), caught by the outer boundary | each extension whose variables the instrument's D8 list names | `render-threw` | `an instrument naming <ext>'s variables failed to render` | ledger, recorded by `containProvided` in `render` and in `fills` | once per session, by scope and kind |

The base's declaration refusals that survive keep their kinds and sentences
(`registration-listener.ts:197-199`, `:209-218`, `:234-243`): `no-default-format`; `member-unusable`
for `fills` and `options`; `option-unimplemented`, `seconds` included (D8); `unparseable-default-format`;
and `label-not-string`.

These retire: `no-resolvers`; `option-without-bar` and `formats-without-composed`; `member-unusable`
for `bar`, `variableForms`, `variableFg` and `composed`, which `retired-member` replaces; and
`resolver-not-function` and the declaration's `unparseable-composed-format`, which the variable rows
replace.

The `settings-formats-kind` row replaces both of today's sentences (`configuration.ts:219`, `:339`),
which say the instrument carries the kinds, because the set now belongs to the variable (M5). Each path
keeps its own subject prefix, as today.

`<what>` comes from `describeValue` (`instrument-binding.ts:74-86`, today's “returned a promise” at
`:157` included). A form's fault inserts “'s form `<form>`” after the variable's name and keeps the
variable's scope. A composed variable's `select` inserts “'s select”, and a value inserts “'s value
`<value>`”, the same way, and both keep the variable's scope.

A `number`'s fault inserts “'s number” and a `foreground`'s inserts “'s foreground”, the same way, and
both keep the variable's scope. `<declared>` is `text` for a text, a form, a select and a value
(`instrument-binding.ts:167`), `a finite number or null` for a number (`:236`), and `a theme colour`
for a foreground (`:249`, `:255`).

The `foreign-namespace` refusal applies whether or not `<other>` has registered: it is a rule the vet
applies, not a parse fault, so it cannot ride on `unparseable-default-format`, whose parse would accept
`$other.x` once that extension has registered.

The `render-threw` row follows the escape the outer boundary exists to catch (`instrument-binding.ts:153-154`,
where the `then` read sits outside `call`'s `try` on purpose). The boundary cannot tell which variable
threw, but it knows which namespaces its instrument's name list holds, so the sentence is scoped to
each extension and stays true even when an instrument names two. An instrument naming two extensions'
variables records one fault per extension, and `render` still returns `""` while `fills` still returns
the top-level answer, as today.

**Refusals the format language makes.** The parser writes one sentence apiece, and the reader prefixes
it with the instrument's unchanged prefix. `<written>` is the text from the `$` through the first `)`
after it, or to the end of the format when none follows; a bare `$bar` or `$timed` not followed by `(`
is written as itself.

| Fault | What the parser writes, after the instrument's prefix |
|---|---|
| An unknown bare name, or `$jefferson.x` | `format names a variable Jefferson does not provide: "$frmat"` |
| A name in a kind's text that is none of its composed variable's values, a shared name such as `$notice` or `$model` included | `formats.<kind> names a value its composed variable does not carry: "$<name>"` |
| A second level | `format names a variable more than one namespace deep: "$taiknr.a.b"` |
| Any bar that is not `$bar(name)` | `format writes a bar it cannot read: "<written>"; a bar is written $bar(name)` |
| Any timed piece that is not `$timed(name, seconds)`, seconds outside the range included | `format writes a timed piece it cannot read: "<written>"; a timed piece is written $timed(name, seconds), with seconds a whole number from 1 to 60, written with no leading zero` |
| A timed piece over a name in an extension's namespace, whether or not that extension has registered | `format times an extension's variable, which carries no change to count from: "<written>"` |
| A modifier after `$bar(...)` | `format puts a modifier on "<the bar as written>": "\|<name>"`, today's sentence at `format.ts:128` |
| Either call in a kind's text | `formats.<kind> puts a visual in a plain format: "<call>"` |
| A second width-taking call | `format names a second width-taking variable: "<the second call>"`, today's sentence at `format.ts:88` |
| A custom definition that writes no `format` | `instrument "<name>" writes no format, and Jefferson ships no instrument by that name` |

A chain after `$timed(...)` is no refusal (D11).

The unknown-name sentence replaces today's “it does not declare” (`format.ts:84`) for a format; a
kind's text, parsed in plain mode, takes the value row above, because its names are the composed
set's values (`AGENTS.md`, “Adding a notice kind”). The two places that read it move with it: the
match at `configuration.ts:300` and the sentence at `:303`, so the provided path reads “which
Jefferson does not provide”. The kind paths at `configuration.ts:224-228` name the kind where today
they forward `format`.

Each row has one channel per path:

- the document's rejection, for Jefferson's own and custom instruments;
- that instrument alone for a provided instrument: through `settings-parse` for its configured format
  (`configuration.ts:302`), and through `settings-formats-parse` for a configured kind text;
- that instrument alone through `settings-formats-parse`, from D12's check in either order, for a kind
  text of any instrument whose D8 list holds an extension's name (D12);
- the registration's `unparseable-default-format` for a provider's default format.

`settings-formats-parse` carries the parser's sentence after the provided path's prefix, naming the
kind, as `settings-parse` does. It replaces today's fixed sentence at `configuration.ts:347`.

Two shapes it obliges in code, both small: the namespace warning gets a home beside `UnknownName` in
`configuration.ts`, and a refused custom definition joins `reading.refused` under its full name so its
rows render `blank` with no unknown-name warning.

*Alternative.* A variable's fault scoped to each instrument that names it would print the same sentence
three times and blame two of Jefferson's own instruments for taiknr's throw — the case CB-08 measured.

### D14. A custom instrument's placement and resolution (O9; M21)

A document's `instruments` key with no dot and no shipped instrument's name defines an instrument, and
that key's value must write a `format`. Its full name is `jefferson.custom.<name>`; a row may place
either spelling; both spellings in the block reject the document, as two spellings of one instrument do
today. It has no default label.

`configuration.ts` builds the read's definitions **before** anything resolves, and both the row's key and
the block consult them before `source.resolve`, so no known name is reported as unknown. They never enter
the registry: `registration.ts`'s `clearProvided` keeps every `jefferson.` name, so a definition that
entered it would outlive its document in the next read (T11). A row holding one carries the full name,
which is what makes two spellings one instrument and one configuration.

### D15. The channel stays, and the retired members are refused (M15)

`jefferson:registration` keeps its name. A key Jefferson never knew is still ignored; a member this
change moves off the declaration is refused with one warning naming the instrument and the member,
never ignored. The reason it is not a new channel: the new-channel clause was Michael's own council
ruling, not Joel's, and a new channel would leave an unmigrated provider unheard behind an
unknown-instrument warning that names the wrong cause.

`shownUntil` was never a member of the published contract (`instrument-contract.ts:34-50`; the
2026-11-16 provider follow-up), so a provider that writes it writes a key Jefferson never knew, and it
is ignored. The retired members are the ones `instrument-registration`'s “Jefferson reads both messages
tolerantly” lists, and `registration-listener.ts` holds them in one constant, in that order.

**The mechanism.** One list in code: the constant's type is the literal union of those five names, and
the declaration's copy table is pinned to `keyof ProvidedDeclaration | RetiredMember`, each retired key
copied as `true` when it reads anything other than `undefined`, so no retired function is kept. Reading
them is the property access today's table already makes at arrival. For each declaration, after its
name, `name-taken` and `name-repeated`, and before the default format's type and parse, the vet refuses
with D13's `retired-member` row, naming the first retired member present in the constant's order.

**The variables, copied at arrival.** `REGISTRATION_COPY` copies `variables` as a map whose every value
goes through `VARIABLE_COPY`, and that table is pinned with
`satisfies Record<keyof VariableDeclaration, MemberCopy>`, which covers all five members of D4's union
(measured). In `VARIABLE_COPY`, `forms` is copied as a map; `composed` goes through `COMPOSED_COPY`, now
pinned to `keyof ComposedSet<unknown>` — `select`, `values` and `formats`, with `values` and `formats`
copied as maps — and every function is kept as posted. The map-of-tables copier defines entries as
`mapCopied` does (`Object.fromEntries`, never assignment; `registration-listener.ts:51-57`). So every
member of a variable is read once, at arrival, and “A held message is judged as it was posted” holds for
variables as it does for declarations.

### D16. One home each for the rules the council found stated twice (M26)

The clamp, its normalisation and the rule that both readers read the clamped number live once in the
spec's “A bar of a value that is no number draws empty”, and in code once in `bar.ts` (D7). The bar's
grammar and its refusals live in “$bar names the variable it draws” and in `format.ts`. The one
width-taking variable lives in “$bar takes the width the rest of the format leaves”. The modifier
requirement points at those three instead of restating them. This design adds no fourth statement of
any of them.

### D17. The ADRs this change needs (O11; M15, M25, M35)

Five new ADRs, one decision per file, because a record's body is never rewritten: each new one carries
the decision this change makes, and the ADR it displaces keeps its text and gains a line naming its
successor.

| New ADR (numbered from `docs/adr/`'s next free number in the docs pass) | The decision | What it supersedes |
|---|---|---|
| Variables are one shared set, and an instrument holds none | The model: Jefferson's data and each provider's, namespaced one level by who provides them; forms, colour, number, instant and composed set belong to the variable; the custom-name collision is accepted, because a name a document defines today may ship later and the shipped name wins (M35) | ADR 0010 (a variable declares its forms) in part — the decision stands, its home moves; ADR 0012 (the composed set) in part — the two sets stay separate, the set moves to the variable; ADR 0020's `!` notice example in part: `formats` now needs a format naming a composed variable (M5), so the example holds in a threshold's state |
| A document defines the instruments its rows place | A bare block key that is no shipped instrument's name defines one, `jefferson.custom.<name>`, no default label, resolved from the read and gone with it | ADR 0019's clause about a name in Jefferson's namespace |
| `$bar(name)` draws the variable it names, and one function decides its number | Parser grammar, the number's source, the clamp, thresholds watching the bar's variable | ADR 0022's source-of-reading sentence; ADR 0020's `$bar` wording |
| A visual names the variable it shows, and the format carries its seconds | `$timed(name, seconds)`; the piece hides alone, whether its time ran out or its variable is unknown, and takes the chain its variable takes; no visible time on a declaration | ADR 0013's `shownUntil`-on-the-declaration decision |
| An extension declares its variables once, at its registration | The provider contract: one set per extension, declarations hold none, the channel kept | ADR 0017's new-channel sentence (M15 — this one is amended in place, since Michael bound that wording and the decision it serves stands) |

Amended rather than superseded, because only a stale name or channel sentence is wrong and the
decision stands: ADR 0017 (the channel sentence) and ADR 0021 (`$level` in its prose). ADRs 0006,
0008, 0011, 0014 and 0019's warning rule are untouched. One more record is not an ADR: the rename table
lives in the docs and in the Migration Plan, never in code (M23).

### D18. The notice's kinds and value names move with the set (M3, M5, R5)

`components/variables/notice.ts` holds the kinds, each kind's value names (`$tokens`, `$cost`, `$idle`,
`$blocks`) and each kind's default text; `data/notice.ts` keeps pi's rule and its constants. The
`notice` instrument keeps a declaration whose default format is `$timed(notice, 10)`, and a user's
`formats` on any instrument layers over the defaults key by key, as a threshold's own `formats` already
does (PR #26 DEC-5). Kind values stay local to the kind's text and never join the shared set (R5, T9).

Two consequences the docs pass carries: `AGENTS.md`'s “Adding a notice kind” step now names
`components/variables/notice.ts` for its `FORMATS` entry, and `docs/notices.md` says that `$tokens` in
a kind's text is the notice's own count while `$tokens` is no longer an instrument's name at all.

### D19. No cache, no second path, no report (M34, M37, S9)

Each instrument resolves what its format names, every render, through the lookup; the row's memo already
holds one text per width per sample, no measurement shows a resolver whose cost matters, and a memo would
be a cache the change never asked for. `/jefferson` keeps reporting the row count. The provider opt-in
governs a provider's own instrument, not its variables, so a user's instrument may draw
`$bar(taiknr.pct)` with thresholds without any opt-in — stated in the docs pass, not the specs.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| Joel's `~/.pi/agent/pi-jefferson.json` uses `$level`, `$tokens/$window` and a bare `$bar`, so the whole file is refused on the first start after merge and the placeholder row renders (T1) | The Migration Plan's step keeps a copy of the file first and rewrites it during Joel's live check, with the rename table beside it. No code collects the stale names into one message: the reader stops at the first fault, as it does for every fault (M23). |
| taiknr's registration is refused whole and Joel's three taiknr rows render placeholders (T2) | Accepted by Q1(b) and stated in the Migration Plan, with the taiknr card's work listed. The refusal's sentence names the retired member, not “carries no variables”, so the cause is visible: the vet checks the retired members before it reads the default format (D15). |
| A shipped or custom format names `$taiknr.x`, taiknr's resolver returns an object whose `then` getter throws, and today the throw escapes the boundary and takes the footer render down (T4) | The boundary follows the variable (S8). The test posts a real registration through the listener and must go red on a build that wraps only `isProvidedName(declaration.name)` — M30's condition, so a wrong implementation cannot pass it. |
| A `NaN` or negative reading draws one thing and chooses another state, as it does today below zero (T6) | One normaliser, one caller per sample, and `drawBar` never receives `NaN` (D7). The scenarios at 0 and at `NaN` name the state and the track together. |
| An instrument other than `notice` shows the notice and never receives one, because the feed's gate is keyed to the instrument's name (T8) | The gate is computed from the parsed formats, and a late bind opens the feed's subscriptions through `noticeNamed` (D10), and the test places `llm` alone with no `notice` row. |
| A blind rename of `$tokens` breaks the notice: the same spelling is a context name and a kind's local value (T9) | Only the shared set is renamed; kind texts and their value names are out of the sweep, and the notice suite's kind-format tests stay green. `$cost` keeps two meanings and the docs say which is which (D18). |
| A custom definition that entered the registry outlives its document and answers the next read (T11) | Definitions live in the read, rows carry the full name, and the scenario “A definition does not outlive its document” is the test. |
| The option check runs before the parse, so a custom instrument's `thresholds` is judged from a declaration that no longer carries a bar member (T12) | Parse first, then derive the allowed keys (D8), with the inspector as the one predicate. |
| The published sample provider's extension name `sample-provider` cannot be written as a namespace, so the guide's copy-paste example does not work (T14) | Renamed to `sample_provider`, which compiles under the new type check (M31), and `tests/fixtures/sample-provider/provider.mts` is the compiled proof. |
| Rebase drift: a MODIFIED block copied from PR #26's text silently reverts anything Joel's live check of #26 changes (CR-9) | The Migration Plan's re-diff gate, run against the archived `openspec/specs/` text after #26 archives. |
| A user's settings file is refused for one stale name per restart, one fault at a time (RDY-5) | Accepted and stated: the only file with the old names is Joel's own, rewritten once during the live check; the docs carry the rename table (M23). |
| A name a user defines today ships as a Jefferson instrument later, so their definition starts configuring the shipped one and its default label appears (T15) | Accepted in the model ADR and the migration notes; no scenario can test a future name (M35). |
| Two places try to decide when a piece hides — the store and the visual — and they disagree by a sample | The store holds the instant and no longer hides anything; `timed.ts` is the one place that compares, and the binding forwards the instants the resolution returns, so it never compares (D11); the store's test asserts it still holds an expired notice. |
| A render that places no showing piece leaves a stale pending repaint and the footer repaints once too often | Every footer render commits what it collected, and a render that collected nothing cancels the pending repaint (D11). |
| A shared provider variable resolved by three instruments costs three resolver calls per render | Accepted, not memoised (M34); faults stay once per variable so the three calls cannot multiply a warning. |

## Migration Plan

### The order, with the gate

1. PR #26 passes Joel's live check, merges, and archives its change.
2. This branch rebases onto that `main`, absorbing anything his live check changed.
3. **The re-diff gate.** PR #26's text as this branch copied it (`openspec/changes/bar-thresholds/
   specs/` at the commit this branch stacks on) is diffed against the archived `openspec/specs/` text,
   and every difference Joel's live check made is folded into the matching MODIFIED block. The gate
   also diffs each MODIFIED block's requirement text and scenario bodies, not only its titles, against
   its archived base. Every base sentence the block does not keep, respelled to this change's names, is
   either retired by a ruling the block's Source names, or has its one home in another requirement the
   block points at. Requirement text stays within OpenSpec's 500-character limit, which `--strict`
   enforces on a MODIFIED text that grows past its base (`validator.js:678-686`). Each
   MODIFIED block keeps every scenario title of its base, respelled to this change's names. OpenSpec
   refuses one that drops or retitles a base scenario: once the base exists, `validate` reports it as
   an ERROR and archive throws (`validator.js:688-699`, `specs-apply.js:403-405`), so step 4 is the
   check.

   Three base scenarios keep their titles with a new outcome (M7):
   - “An option named without a bar” is accepted;
   - “A format that leaves the bar out” and “A list that changes only the fill” reject the document,
     as “Thresholds with no bar” says.

   “A modifier on the width-taking variable” keeps its title with a body pointing at “A modifier on a
   bar” (M26).

   One requirement is retired and re-added under a new title: “A notice's text is a format with
   declared variables” becomes “A notice kind's text is a plain format with the notice's own values”.
   That drops its “An empty kind text under a format that leaves out `$notice`” (M5; its principle is
   proven by “A threshold whose format drops the composed variable” and “A composed variable the
   format leaves out”).
4. Verify: `pnpm typecheck`, `pnpm test`, and `openspec validate custom-instruments --strict`, which
   must print no “Archive would refuse this delta” line. That line is how validate reports a MODIFIED or
   REMOVED header with no base, and `--strict` alone passes over it.
5. Joel's live check, on the real footer. **His step, and the only one nobody else can do:** copy
   `~/.pi/agent/pi-jefferson.json` aside, then rewrite it with the table below. Nothing is done until he
   has watched it work.
6. Merge. The docs pass follows the implementation, and the change archives after it.

### The clean break, as a table a reader can apply

No alias, no rename table in code, and a file that keeps an old spelling is refused at its first fault.

| Retired | Now | Where a reader meets it |
|---|---|---|
| `$level` | `$thinking` | a `thinking` format |
| `$tokens`, `$window`, `$percent` in an instrument's format | `$contextTokens`, `$contextWindow`, `$contextPercent` | a `context` format |
| `$input`, `$output`, `$cacheRead`, `$cacheWrite` | `$inputTokens`, `$outputTokens`, `$cacheReadTokens`, `$cacheWriteTokens` | a `tokens` format |
| `$name` | `$sessionName` | a `session` format |
| `$bar` | `$bar(name)` | every format that draws a bar, a threshold's own included |
| `"seconds": 8` on `notice` | the format `$timed(notice, 8)`, keeping any chain written after `$notice` (`$notice|accent` becomes `$timed(notice, 8)|accent`); the shipped default is `$timed(notice, 10)` | the `notice` instrument's settings |
| a `notice` format naming `$notice` and relying on the ten-second default | `$timed(notice, 10)` in its place | the `notice` instrument's settings |
| a `notice` format with literal text beside `$notice`, such as `⚠ $notice` | the format `$timed(notice, 10)`. Text written before `$notice` moves into the label (`"label": "Notice: ⚠"`); text written after it moves into each kind's text through `formats` | the `notice` instrument's settings |
| a declaration's retired members (listed in `instrument-registration`, “Jefferson reads both messages tolerantly”) | the registration's `variables`, once for the extension | every extension's registration |
| an extension named `sample-provider` | `sample_provider` | the guide's sample and the published fixture |
| thresholds on an instrument with no bar | thresholds on any instrument whose formats draw one | a document that writes them without a bar |

Joel's own file needs three changes: `thinking`'s `$level` becomes `$thinking`; `context`'s
`[$bar] · $tokens/$window` becomes `[$bar(contextPercent)] · $contextTokens/$contextWindow`, with its
four thresholds kept, so each change is one row of the table above; and `notice`'s `seconds: 8` becomes `"format": "$timed(notice, 8)"` if he wants
to keep eight seconds. The three taiknr rows change when taiknr moves, not before.

### Accepted, not fixed

One consequence is recorded here rather than designed away (M35): a name a document defines today may
be an instrument Jefferson ships later, and from that version the user's block key configures the
shipped instrument and its default label appears. No scenario can test a name that does not exist yet,
the `statusline` scenario “A name a shipped instrument has” already pins which one wins, and the model
ADR carries the same note so the next reader is not surprised by it.

A second is accepted for the same reason: a format that names a bare `$notice` shows the notice until a
newer one replaces it, because only a timed piece has a time. Joel's 2026-11-30 answer, which supersedes
M3's “No instrument shows a notice past its time”, decides it, and the docs pass says so beside the
rename table.

A third is accepted for the same reason: text written outside a timed piece stays when the piece hides,
and shows before any notice arrives, because only that piece hides (Joel's 2026-11-30 #2). So
`⚠ $timed(notice, 10)` renders `Notice: ⚠` whenever no notice shows. The table's row gives the spelling
that keeps today's footer, and the docs pass carries both beside the rename table.

### Rollback

The revert set is the Jefferson commit before this change and the copy of
`~/.pi/agent/pi-jefferson.json` kept in step 5, plus taiknr's commit from before its own move if that
card has shipped by then.

After the revert, taiknr's three rows render again. The previous Jefferson accepts taiknr's current
registration — the version-skew table's old-shape cell; measured, all four of its instruments register
under the commit before this change — and the restored copy still places them. That holds while taiknr
is on its current shape. If taiknr's own card has shipped its new shape by then, the previous Jefferson
refuses it as carrying no variables (the version-skew table), which is why the set then takes taiknr's
commit too.

The revert restores the previous behaviour with no data migration, because nothing this change writes
persists: the store's instants and the definitions are per session and per read.

### Version skew

| | provider in the old shape | provider in the new shape |
|---|---|---|
| **This Jefferson** | refused with one warning naming the retired member; its instruments' rows render `blank` (Q1(b): taiknr's three rows show placeholders) | accepted |
| **The previous Jefferson** | accepted, as today | refused as carrying no variables; acceptable before 1.0.0 (M15) |

The extension-author guide states the minimum Jefferson version for the new shape, so a provider author
reads the requirement instead of discovering it at runtime.

### The provider contract change, handed off (Q1(b))

This change moves Jefferson's side of the contract, and taiknr's move is a separate card. Until that
card ships, taiknr's registration is refused and its rows show placeholders — Joel's choice, and the
reason the live check uses Jefferson's own instruments. The card's work, so the hand-off is complete:

- declare its variables once, at the registration level, reading its own fields;
- spell every name in a default format with its namespace, `$taiknr.…`;
- write `$bar(name)` in place of `$bar`, and set its thresholds on the instrument that draws it;
- drop every retired member `instrument-registration`'s “Jefferson reads both messages tolerantly”
  lists from every declaration;
- name its extension something a format can spell (it already does).

No taiknr data is lost in the move: its fields stay its own, and the repeated variable declarations C3
found (`withheld` twice, `stubbed` twice, `recalled` twice, `approx` four times) become one variable
each, because each repeat is the same function (T3).

### Only after the merge, and only the docs pass

The records “Docs and records” lists, and the ADRs D17 lists. Documents never block this feature, and
they get no review loop of their own.

## Open Questions

Nothing here changes the specs, the approach or the breakdown.

- **The next free ADR number.** The evidence names ADRs up to 0022, so the five new ones take the
  numbers the docs pass finds free in `docs/adr/`.
- **`$timed` on a provider's variable.** A provider variable carries no last-change instant, so
  `$timed(taiknr.saved, 5)` is refused today (D13). Whether a provider may supply one is the 2026-11-16
  follow-up, left open on purpose (`michael-orientation.md` S10), and giving a provider's variable an
  instant is what lifts the refusal. This design neither builds it nor closes it: the internal shape has
  the member, the published one does not (D4), and no provider opt-in exists for it.
- **Where the rename table finally sits in the docs.** `docs/instruments.md` and `docs/formats.md` both
  could hold it; whichever page a user opens to write a format is the one that should, and the docs pass
  decides with the page bodies in front of it.
