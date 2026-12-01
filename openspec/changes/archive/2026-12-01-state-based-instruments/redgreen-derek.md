# Red/green spike: state-based-instruments

Sixty-seven checks, one per behaviour the delta spec and `design.md` imply: fifty-five fail at the
base commit and pass with the smallest change the design specifies, and twelve already hold at the
base, so they are pins. The change builds clean and the whole suite passes: `982/982` under
`node --test` and a clean `pnpm typecheck`.

## How the spike ran

- **Base:** commit `78ce638` on branch `state-based-instruments` ("Close the spacer review's minor
  findings…"), the tip the brief names. `git status` there shows only this change's untracked
  `openspec/changes/state-based-instruments/`, and no other writer.
- **Copy:** a full copy under `mktemp -d`
  (`/var/folders/bg/vzcr9n991d90wx8q5g5n8jhc0000gn/T/tmp.LhCPPolv2B`), with `node_modules` removed
  and `pnpm install` run inside it (`+125`, `pnpm v12.17.0`). Nothing links to the project checkout,
  and the checkout at `/Users/joelleibow/.herdr/worktrees/pi-jefferson/state-based-instruments` was
  never modified: no commit, no push, no staged file, no install.
- **Base measurements, before any check was written:** `pnpm test` → `ℹ tests 915 / pass 915 /
  fail 0`; `pnpm typecheck` → `tsc --noEmit`, no output. That reproduces the design's `915` figure.
- **The checks:** `tests/state-instruments.test.ts` in the copy (1,218 lines), run with
  `node --test tests/state-instruments.test.ts`. Its fixtures are the repository's own
  (`tests/configuration-source.ts`, `tests/fake-theme.ts`, `tests/session-harness.ts`); the
  end-to-end checks drive the real registration listener, registry and field store through
  `harness()`.
- **No model call was made.** Nothing in this spike needed one.
- **Kept for the Implement phase**, in the change's working directory (out of git) at
  `.pi/marbleization/state-based-instruments/`: `redgreen-checks.ts` is the 67-check file as it ran,
  and `redgreen-change.diff` is the whole implementation this report measures. The copy itself was
  removed when the spike ended.

## The checks

`base` is the check's result at `78ce638`; `head` is its result with the change.
Every red failed at its own assertion. The largest group fails because the base refuses a document
that writes `active` or `inactive` — the keys are not in `OFFERED_OPTIONS`, so the read rejects the
document (or the whole registration) before anything could render:

```
pi-jefferson: …/pi-jefferson.json was rejected (instrument "recallState" carries an option its
declaration does not have: "active"); rendering the default row
```

The adapter checks (`F2`, `F6`, `F7`) fail earlier, in the model the change widens: `isBoolean` is
`undefined` on a variable with no `number` member, and `booleanValue` does not exist at all.

### R-A — An instrument takes an active format and an inactive format

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| A1 | label `Recall:`, format `$taiknr.recallRunning`, `active: "deciding"`, provider reports true → `Recall: deciding` | spec "Joel's recall flag" | red | green |
| A2 | a document that writes neither key renders as it does today (`Model: …`, `Recall: deciding`) | spec "A document that writes neither key" | **pin** | green |
| A3 | a definition with the two keys and no `format` is rejected, naming the instrument and its missing `format` | spec "A definition still writes a format" | **pin** | green |
| A4 | two rows placing the configured instrument both render `Recall: deciding` | spec "One setting, two rows" | red | green |

### R-B — The latest value the provider reported picks the format

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| B1 | true renders `active`'s text, then false renders `inactive`'s | spec "A flag that starts and stops" | red | green |
| B2 | the variable words false `idle`, the row renders the document's `round over` | spec "A provider's own wording is not what picks" | red | green |
| B3 | three renders after one report all show `active`'s text | spec "A value once reported stays in force" | red | green |
| B4 | a text resolver that throws, `active` naming no variable → `deciding`, no fault | spec "The provider's own text is not consulted" | red | green |

### R-C — The chosen format is the instrument's whole text

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| C1 | format `… · $taiknr.recallIds ids`, `active: deciding` → `Recall: deciding`, the ids gone | spec "The whole text replaces the format" | red | green |
| C2 | an unreported variable the picked format does not name cannot blank the row | spec "An unavailable variable the chosen format does not name" | red | green |
| C3 | an unknown variable the picked format *does* name blanks the instrument, label included (`""`) | spec "An unavailable variable the chosen format names" | red | green |
| C4 | `Recall: idle`, with the one gap, while the flag is false | spec "The label still goes in front" | red | green |
| C5 | the instrument's background covers the label and the chosen text | spec "The style covers the chosen text" | red | green |

### R-D — A flag with no reported value is not false

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| D1 | before the first report the state in force's format renders — here `""`, because it names only the flag | spec "Before the provider's first report" | red | green |
| D2 | a provider that never reports renders the format, never `inactive` | spec "A provider that never reports" | red | green |
| D3 | a numeric reading of 0 is no value: the format renders | spec "A number is no value" | red | green |

### R-E — One of the two formats written alone is enough

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| E1 | `active` alone: its text while true, the format while false | spec "Only active written" | red | green |
| E2 | `inactive` alone: its text while false, the format while true | spec "Only inactive written" | red | green |
| E3 | no warning and no fault for the key left out | spec "No warning for the missing key" | red | green |

### R-F — The flag is the Boolean a provider's field declares

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| F2 | the real adapter sets `isBoolean()` on a boolean field's variable that carries no `number`, and the two states render | spec "A flag a provider gives no number"; design defect 2 | red (`undefined`) | green |
| F3 | `format: $bar(taiknr.recallRunning)`, `active: busy` → accepted, renders `busy` while true | spec "A bar of a flag" | red | green |
| F4 | a `number` field is no flag: refused alone in **both** load orders, rows blank, one warning naming it and `active`, the rest rendering | spec "A number field is no flag" | red | green |
| F5 | a composed variable is no flag: the definition is rejected | spec "A composed variable names no flag" | **pin** (by the option check) | green |
| F6 | a variable named `state` reading the field `recallRunning` is no flag (real adapter), and the document refuses that instrument alone | spec "A field another name reads" | red | green |
| F7 | `booleanValue()` is nothing before the first report, then the latest report, and nothing for a number field | design D3's member table | red (member absent) | green |

`F1` (spec "taiknr's recall flag") is not a separate check: A1, M1, O2 drive it with a registration
that carries `fields` and `variables` only, and no provider changes anywhere in the spike.

### R-G — An instrument that names no flag refuses the two keys

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| G1 | `path` with `active` → rejected, default row, warning naming `path` and `active` | spec "One of Jefferson's own instruments" | **pin** (option check) | green |
| G2 | `llm` with `format: $model`, `active: working` → rejected, naming `llm` and `active` | spec "A document's own definition" | **pin** (option check) | green |
| G3 | a provided instrument that opted in and names no flag → refused alone, `settings-inactive`, one warning, rest renders | spec "A provided instrument" | red | green |
| G4 | `inactive` beside `$model` on the shipped `model` → rejected | spec "A key written beside a variable that is no flag" | **pin** (option check) | green |
| G5 | a definition held for taiknr's registration, **both** load orders → refused alone, `active` named, rest renders | spec "A definition held for a provider's registration" | red | green |
| G6 | `active` in a threshold at 150 → accepted, no warning, `hot` never renders | spec "A key in a threshold the reader drops" | **pin** | green |

### R-H — An instrument answers to one flag

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| H1 | format names one flag, `active` another → refused alone, `second-flag`, warning names `$taiknr.archiving` | spec "Two flags in one instrument" | red | green |
| H2 | `active: $bar(taiknr.otherFlag)` → `second-flag` naming `$taiknr.otherFlag` | spec "A second flag named in a bar" | red | green |
| H3 | a threshold's own `inactive` naming another flag → `second-flag` | spec "A threshold's own key names another flag" | red | green |
| H4 | `format` and `active` naming the same flag → accepted, renders | spec "One flag named twice" | red | green |
| H5 | two flags and neither key written → accepted, both texts render | spec "Two flags and neither key written" | **pin** | green |

### R-I — Each key's value is a format string

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| I1 | `path` with `"active": {"fg": "warning"}` → rejected, naming `path` and `active` | spec "A settings object where a format belongs" | **pin** (option check) | green |
| I2 | `"inactive": "idle · $recallIds"` → the warning names `model` **and** `$recallIds` | spec "A format naming no variable" | red | green |
| I3 | a provided instrument with `"inactive": {"fg": "warning"}` → refused alone, one warning naming it and `inactive` | spec "A bad value on a provided instrument" | red | green |
| I4 | `"inactive": ""` with a label → `Recall:` alone | spec "An empty string" | red | green |

I2 is the one check in this group that distinguishes the mechanism: at the base the document is
refused for an unoffered key and the warning never names the variable.

### R-J — Both keys are formats and take every rule a format takes

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| J1 | `active: deciding\|warning` renders in `warning`; `idle` keeps the instrument's style | spec "A colour per state" | red | green |
| J2 | `active: $bar(taiknr.pct)` at width 100 and pct 60 draws `█`×60 + `░`×40; while false the instrument is `idle` and does not fill | spec "A bar in one state" | red | green |
| J3 | `thresholds` accepted on the strength of a bar only `active` draws; false at 60 → `idle, busy`, at 40 → the top-level format | spec "Thresholds a state's bar makes acceptable" | red | green |
| J4 | `namesNotice` is true; at `sampledAt` 4,000 the notice's `warning` text then ` deciding`; at 8,000 `deciding` | spec "A timed piece in a state"; design D2's own test | red | green |
| J5 | `inactive: "  idle  "` renders `idle` | spec "Whitespace at a key's edges" | red | green |
| J6 | `$bar(contextPercent)` in format and `$bar(contextTokens)` in `active` → rejected, `draws two bars: $bar(contextTokens)` | spec "A second bar across the two states" | red | green |
| J7 | `$notice` in format and the composed `$taiknr.state` in `active` → refused alone, `$taiknr.state` named, rest renders | spec "A second composed variable across the two states" | red | green |
| J8 | format `$taiknr.working`, `active: $taiknr.state` → `Working on 3` | spec "A composed variable a state names" | red | green |

Spec "Text the two states share" has no observable of its own — it says the user writes the shared
text into `active`, which C1 already pins — so it has no check.

### R-K — The flag picks one state per sample

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| K1 | `fills()` is true while the flag is true and false while it is false; and when choosing the state throws, the fallback is the **top-level** format's `fills` (false), never the state's | spec "A fill that comes and goes with the flag"; design `michael-01` | red | green |
| K2 | the same text at width 0 and at width 200 | spec "The state at two widths" | red | green |
| K3 | one row, two placements → both render `active`'s text | spec "One instrument twice in a row" | red | green |

K1's second half is how the design's `michael-01` decision is proved: a bar only `active` draws still
reads its number (`D7`), and the throwing-state fallback stays the top level's.

### R-L — Inside a threshold the two keys layer as format does

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| L1 | top level writes both keys, a threshold at 90 writes only a `format`, flag true at 95 → the top-level `active` | spec "A threshold that writes only a format" | red | green |
| L2 | top level writes only `active`, threshold at 90 writes a `format`, flag false at 95 → that threshold's `format` | spec "A threshold's format where the top level writes one key" | red | green |
| L3 | a threshold at 70 with its own two keys, flag true at 75 → that threshold's `active` | spec "A threshold's own two keys" | red | green |
| L4 | threshold writes `active` only, top level writes `inactive`, flag false → the top-level `inactive` | spec "A key the threshold leaves out" | red | green |

`thresholds.ts` gained nothing: the two keys ride the existing `layerThreshold`, whose one-level merge
equals whole replacement because every `Parsed` key is always present (`parseFormat` returns
`{ segments, names, bar, pending }` with `bar` an own key even when `undefined`).

### R-M — A provided instrument takes the two keys by its opt-in

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| M1 | a declaration naming both keys in `options`, both written, a real report → `Recall: deciding` | spec "A declaration that opts in" | red | green |
| M2 | a declaration naming no options with `active` written → refused alone, one warning naming it and `active` | spec "A declaration that does not opt in" | **pin** (option check) | green |

### R-N — The offered keys and the contract's option list name the same keys

The tie is not a runtime check; it is the compile-time tie `design.md` D9 specifies, and it is
measured three ways (see "What the design claims, measured" below).

### R-O — The check waits for the flag's field declarations

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| O1 | the document is read **before** taiknr registers → from the first report the row renders `Recall: on call`, the user's words, not the variable's `deciding` | spec "…arrives after the read"; design D8 | red | green |
| O2 | the same document read **after** taiknr registers → the same text (the control) | spec "…arrives before the read" | red | green |
| O3 | variable in the first registration, the field only in the second → refused alone at the join, naming it and `active` | spec "A boolean field a later registration declares" | red | green |
| O4 | `connected` declared boolean only by the second registration → still accepted, no warning; `busy` while `working` is true whatever `connected` reports; the format once `working` is false | spec "A second flag a later registration declares" | red | green |
| O5 | taiknr never registers, named **only** in `active` → held, blank, one warning naming it and `taiknr` "has not registered" | spec "A provider that never registers"; design D7's `pending` row | red | green |

### R-P — A flag's Shows line stays the variable's own text

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| P1 | `/jefferson` prints `$taiknr.recallRunning  deciding` while the document writes `active: "on call"`, and prints `on call` nowhere | spec "The recall flag while it is true" | **pin** | green |
| P2 | the taiknr table is headed `$taiknr` then `Variable  Shows`, with no column for the two states | spec "The tables keep their layout" | **pin** | green |

### The design's own rows, with no scenario behind them

| Check | What it proves | Source | base | head |
|---|---|---|---|---|
| Q4 | a provider variable misnamed in `active` (`$taiknr.recallIdz`) takes today's `unknown-provider-name` sentence, so `providerNameFault` spans a state's `active` | design D7's `providerNameFault` row; `design-review` CR2-02 | red | green |
| Q5 | a fault raised while picking the flag of an instrument whose **format** names `$model` and whose `active` names `$taiknr.working` is contained: the row renders `""` and one fault names `taiknr` — so `namespaces` spans `active` | design D7's `namespaces` row and its Risks row | red | green |
| Q6 | `active: 5` inside a threshold at 150 (which the reader drops) still rejects the document — every written threshold's values are checked | living "Every value inside a threshold is checked as a top-level value is" | red | green |

## What the smallest change is

Seven files, `199` insertions and `29` deletions, all in the places `design.md`'s Module & File
Placement names:

- `components/variables/variable.ts` — `isBoolean` loses its unused `Readings` parameter; adds
  `booleanValue?: () => boolean | undefined`.
- `components/instruments/instrument-binding.ts` — the adapter sets `isBoolean` and `booleanValue` on
  every non-composed adapted variable, outside the `number` branch; `ConfiguredInstrument` gains
  `active`, `inactive` and `flag`; `InstrumentSettings` omits `flag`; each state binds its three
  formats through the existing `bindState` (`BoundStateFormats = StateFormats<BoundState>`); `pick`
  runs inside `atSample`, once per sample, after the state is chosen; `readsBar` spans every state's
  three formats; `topLevelFills` stays the top level's `format`'s; the `BoundState` comment now says
  at most three per state.
- `configuration.ts` — `values()` parses `active` and `inactive` with `parseFormat` and the same
  foreground check, refusing `settings-active` / `settings-inactive`; every instrument-wide reader
  (`inspectFormats`, `namespaces`, `drawsBar`, `pending`, `providerNameFault`) walks the flattened
  state list; the flag walk (`settings-active` / `settings-inactive` / `second-flag`, all on
  `channel`) runs after the provider-name and `formats` checks, just before the settings are
  returned.
- `format.ts` — the `isBoolean?.()` call site, plus `StateFormats<F>` and `stateFormats` as the one
  home of "a state is three formats" and the order every instrument-wide reader walks.
- `registration-listener.ts` — `fields.declare` before `registry.accept`.
- `instrument.ts` / `instrument-contract.ts` — the two keys in `OFFERED_OPTIONS` and in the
  contract's `options` union.

`thresholds.ts`, `registration.ts`, `data/`, `startup.ts`, `shipped.ts`, the datum groups, the
visuals, `variables-report.ts`, `package.json`, `tsconfig.json` and the workflows are untouched, as
the design says they must be.

Two test files changed, both for reasons the change creates: `tests/registration.test.ts` gains D9's
tie verbatim and drops the hard-coded option union at `usageProvider`; `tests/jefferson.test.ts`'s
export pin gains `stateFormats` (see Gaps 1).

## What the design claims, measured

**D8, the join order.** With the change built and `registry.accept` put back before `fields.declare`:

```
✖ O1 the provider's first registration arrives after the read
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
    [ + 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor'
      - 'Recall: on call' ]
✔ O2 the provider's first registration arrives before the read
ℹ pass 64 / fail 1
```

Exactly as the design says: the after-read test is the one shown failing on today's order, and the
before-read test is the control, because `session_start` drains the held registration before the read.
Restored, `67/67`.

**D9, the compile-time tie.** `tests/registration.test.ts` carries the design's snippet verbatim
(above `usageProvider`, inline type specifiers on the existing `instrument.ts` import, and
`ReadonlyArray<Declared> = []` in place of the hard-coded three):

```
widen OFFERED_OPTIONS alone   → tests/registration.test.ts(2335,7): error TS2322: Type 'true' is not assignable to type 'false'.
widen the contract alone      → tests/registration.test.ts(2335,7): error TS2322: Type 'true' is not assignable to type 'false'.
widen both                    → tsc --noEmit, no output
```

**The base is 915/915 with a clean typecheck**, before the check file existed, which is the figure
the design carries as `unverified` from Michael's measurement. It reproduces exactly.

**The change keeps the baseline.** `pnpm test` → `ℹ tests 982 / pass 982 / fail 0`;
`pnpm typecheck` → `tsc --noEmit`, no output. Of those, 915 are the pre-existing tests, none of whose
assertions changed except the two edits above.

## My calls

Choices the design leaves to implementation:

1. **`StateFormats<F>` and `stateFormats` in `format.ts`.** D4 and D7 require one walk order (the
   state list, then `format`, `active`, `inactive`) for every instrument-wide reader, in two files.
   Rather than repeat that order at each call site, the record and the walk live once in `format.ts`,
   generic over the payload so the binding reuses it for bound states (`StateFormats<BoundState>`)
   and `boundFormats` does not exist. This is the one place the spike departs from a literal reading
   of the design — see Gaps 1.
2. **The flag is settled in `settingsFor` and stored as `ConfiguredInstrument.flag`**, and the binding
   reads `entry.flag` and never re-derives it (D4). `SettingsOutcome`'s settings arm is typed
   `ConfiguredInstrument` rather than `InstrumentSettings`, because that is what it now carries.
3. **`pick` falls back to the state's `format`** when the flag has no report or the state carries no
   key for that report, and it reads the value only when the state carries at least one of the two
   keys, so an instrument with neither key costs no store read per sample.
4. **The refusal's key**: `active` is named wherever any honoured state writes it, else `inactive`,
   computed from one `Set` of the written keys.
5. **`notAFormatSentence` grew a key parameter** (default `"format"`) rather than a second sentence
   builder, so the three "is not a string" sentences keep one home.
6. **`booleanValue` is set on every non-composed adapted variable** (D3), not only on those whose name
   is a declared field: it answers `undefined` for anything else, which is the same answer an
   undeclared field gives, and it keeps the adapter one shape.

## Not verified

- **`J3`'s threshold reading at 40** asserts the top-level format's own text (`idle`), which is what
  the state in force renders; the spec's wording "the top-level format" is checked through the text
  it produces, not through which `Parsed` was chosen.
- **`O4`** reports `connected` only after the second registration declares it, because a report for an
  undeclared field is refused by the field store with its own warning. The scenario's "whatever
  `connected` reports" is therefore exercised after that declaration, not before.
- **`P2`** asserts the layout of the extension tables (`$taiknr`, `Variable  Shows`, no state column)
  rather than Jefferson's own table's, which this change cannot move.
- **Nothing was run on a second Node version.** CI runs Node 22 and 26; only 26.13.1 was available
  here. The change adds no formatted string, so the ICU difference `number-format.ts` pins is not in
  play.
- **No live check by Joel** (his own `recallState` with the two keys against a real `taiknr`); the
  Migration Plan's hand-off already says that comes before the archive.

## Gaps

1. **The design's "no export pin changes" does not survive.** `tests/jefferson.test.ts` lists every
   shipped file's exports and fails when one is added; `format.ts` needed one name,
   `stateFormats`, for the walk order D4 and D7 require in two files, so the pin gained it
   (one line). What failed: `every shipped file's exported keys are pinned…` →
   `AssertionError: ../extensions/jefferson/format.ts` before the line was added. What it touches:
   the `tests/jefferson.test.ts` row of Module & File Placement ("No export pin changes, because the
   change adds no file and no export") and D9's "the file stays types only" — the `pi-jefferson/
   instruments` export and the tarball pin are untouched either way. The two ways out are the one
   taken (an internal export plus one pin line) or repeating the flatten in `configuration.ts` and
   `instrument-binding.ts`, which gives the walk order two homes. Implement should confirm which
   before the tasks are written.
2. **The two assertions the design says "gain the two names" do not name any member.**
   `tests/instrument.test.ts:109` is `assert.deepEqual(declaration.options, OFFERED_OPTIONS)`, and
   `tests/jefferson.test.ts:310` is the export-name list for `instrument.ts`; both pass unedited once
   the constant widens. What failed: nothing — measured green with no edit. What it touches: the
   `tests/instrument.test.ts` and `tests/jefferson.test.ts` rows of Module & File Placement. The one
   assertion that did name the members is `tests/registration.test.ts:2327`, which D9 retires
   correctly.
3. **`M2`, `G1`, `G2`, `G4`, `I1` and `F5` cannot distinguish the new rule from the old one.** Each
   is the spec scenario that expects a rejection naming the instrument and the key, and the base
   already produces exactly that, because an unoffered key is refused by the option check before any
   flag is looked for. They are recorded as pins, not as proofs: only `I2` (the warning must name the
   variable), `G3`, `G5`, `F4`, `F6` and the second-flag checks show the new mechanism. What failed:
   nothing; the scenarios are satisfied by two mechanisms. What it touches: nothing in `design.md`,
   but `tasks.md` should not cite `G1`/`G2`/`M2`/`I1` as evidence of the flag check.
4. **A value check on a threshold the reader drops is checked one level earlier than D5's step list
   suggests.** Q6 proves `active: 5` in a threshold at 150 rejects the document, because `values()`
   runs over every written threshold; D5's table words step 1 under the key rules, which read only
   the honoured thresholds. Nothing failed — D5 already says "Steps 1 and 2 check the value in every
   threshold written, honoured or not" — but the table's `<place>` wording ("or the threshold's place
   phrase when a threshold wrote the value") only makes sense for a written threshold, honoured or
   not. No action; recording it so the tasks stage does not read the table as honoured-only.
5. **`design.md` D5's sentence for a value that does not parse reads strangely when forwarded.** The
   parser's message already begins `format …`, so the sentence comes out
   `"model"'s inactive does not parse: format names a variable Jefferson does not provide:
   "$recallIds"` (measured). It is what D5 specifies verbatim, and I2 only asserts that the warning
   names `$recallIds`; if the doubled word matters to a reader, the sentence and D5's table are the
   docs pass's to word, not this change's.
   Superseded: `redgreen-resolve.md` redgreen-5 changed D5's sentence to `<key> ` followed by the
   parser's message, so the warning reads `"model"'s inactive format names a variable …`. The kept
   diff's `does not parse:` wording is not D5's.
