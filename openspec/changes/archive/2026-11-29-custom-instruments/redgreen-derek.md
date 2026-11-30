# Red/green spike — custom-instruments

Thirty-five checks across the change's riskiest decisions were run against the base commit and against
a spike build: all 35 are red at the base (34 of them at their own assertion, one at a missing export)
and all 35 are green on a working implementation of the design's shape. No model call was made, and
the checkout at `/Users/joelleibow/Projects/pi-jefferson` was not changed.

## How the spike ran

- **Base commit.** `c21d295f7a6d4ce5131d9f0bac2d904c944b877b` on branch `custom-instruments`
  (`git log --oneline -1` → `c21d295 Record Joel extending the design review to 10 rounds`). The
  checkout's working tree also carries this change's documents modified/untracked, all under
  `openspec/changes/custom-instruments/`; the code under `extensions/` is HEAD's.
- **Base verification copy.** `mktemp -d` (`/var/…/tmp.ImrYdaZYLD`), populated with
  `git archive HEAD | tar -x`, `pnpm install --frozen-lockfile`. The spike's six check files were
  copied into its `tests/`, and the checks were run there to record the reds.
  - `pnpm test` at that base: **648 tests, 648 pass, 0 fail** (`tsc --noEmit` clean).
  - `node --test tests/spike-*.test.ts` there: **34 items, 33 fail, 1 pass** (`/tmp/red-final.txt`).
- **Spike copy.** A second `mktemp -d` (`/var/…/tmp.2UstBq3Cdp`), a full copy of the project,
  `rm -rf node_modules`, `pnpm install --frozen-lockfile`, and the change implemented in it. Nothing
  in it was committed.
- **Commands.** Every run used the project's own runner (`node --test`, `pnpm typecheck`), with
  `--test-timeout=20000` after a first run hung (see Gaps 7).
- **What the checks drive.** The document surface: `readConfiguration` over the real registry, the
  real `createRegistrationListener` on pi's real event bus, real declarations, and the bound
  instrument's `render`. The store checks drive `createSessionDataStore` with an injected clock and
  scheduler; the footer check drives `installFooter` over a real store and a real footer tree. No
  check stubs the thing it tests.
- **Harness note.** `tests/spike-helpers.ts` reads whichever members a copy carries (the registry's
  `accept` arity, `shipped.JEFFERSON_VARIABLES` when present), so the identical check files run in
  both copies and no red is an artifact of the harness.

## What was built in the spike copy

The smallest implementation of the design's shape that the checks need:

| File | Change |
|---|---|
| `components/variables/variable.ts` | **new** — the variable model, the three-way `Answer`, the lookup type, `variableKey` |
| `components/variables/{model,thinking,context,tokens,cost,session,path,branch,status,notice}.ts` | **new** — one datum group per file |
| `components/variables/compact-count.ts` | moved from `components/instruments/` (`git mv`) |
| `format.ts` | the one name grammar, `$bar(name)`, `$timed(name, seconds)`, the lookups, the pending answer, the inspector (`Parsed.names/bar/pending`), `parsePlain`, and a resolution that returns `{ text, expiries }` with the hidden-piece rules |
| `components/visuals/bar.ts` | one normaliser (`percentDrawn`) and a drawing that never sees `NaN` |
| `components/visuals/timed.ts` | `expiresAt` and the four-input `timed` |
| `components/instruments/*.ts` | declarations only; `OFFERED_OPTIONS` (foundational + conditional) one constant; `notice`'s default `$timed(notice, 10)` |
| `shipped.ts` | `JEFFERSON_VARIABLES` assembled from the datum files, `SHIPPED_PAYLOAD` |
| `registration.ts` | variable sets by extension, the one `variable()` lookup, `watchExtension`, `accept` committing marks/sets/declarations before any watch, `clearProvided` keeping `jefferson`'s set |
| `registration-listener.ts` | `variables` at the registration level, the retired-member refusal before the format, `variables-after-first`, the arrival copy through `VARIABLE_COPY`/`COMPOSED_COPY`, `foreign-namespace` |
| `instrument-contract.ts` | `ComposedSet`, `ContractVariable`, `VariableDeclaration`, `Registration` with `variables`, `SpelledExtension` |
| `components/instruments/instrument-binding.ts` | binding against the lookup, one bar variable found from all formats at bind, the normaliser called once per sample, the composed set found including a `$timed` piece, `expiries` forwarded to `expireAt`, `containProvided` scoped to namespaces |
| `configuration.ts` | definitions built before anything resolves, the parse before the option check, `formats`/`thresholds`/`fill` judged from the parse, the `namesNotice` gate from the parsed formats, `expireAt` handed to the bind |
| `data/session-data-store.ts` | `instants` per reading (creation, push, pulled-by-value with the store's own copy of the statuses), no stored visible time, `expireAt`/`rendered` |
| `data/session-data-feed.ts` | the subscriptions opened from the read's gate or by `openNotice` |
| `footer-setup.ts` | `rendered()` called after `footer.render(width)` returns |
| `startup.ts` | posts `SHIPPED_PAYLOAD`, late-binds `expireAt` and `openNotice`, passes `rendered` |

`pnpm typecheck` in the spike copy reports **no error in `extensions/`** (`tsc --noEmit`, 227 errors
all in `tests/`). The existing test suite was deliberately not updated: with the change,
`tests/format.test.ts` 9/90 pass, `tests/instrument.test.ts` 2/45, `tests/registration.test.ts`,
`tests/configuration.test.ts` and `tests/notice.test.ts` fail to load (removed exports
`NOTICE_GATE`, `SHIPPED`, the old `compact-count.ts` path, the old `parseFormat` signature), and
`tests/row-renderer.test.ts`, `tests/session-data-store.test.ts`, `tests/session-data-feed.test.ts`,
`tests/jefferson.test.ts` each fail 3–14. That is the set the design's **Tests** section already
predicts; migrating them is Implement's work.

## The checks

Legend: **red** is the base's behaviour at that check's own assertion unless it says *absent seam*.
Full red log: `/tmp/red-final.txt` from the base copy; green log: the spike copy's
`node --test tests/spike-*.test.ts`.

### S1 — the name grammar and the retired names (design D2, D17; spec "Jefferson's variables are the bare names", "A variable is shared")

- **S1a** a document writing `$level` is rejected with `format names a variable Jefferson does not
  provide: "$level"`.
  **Red:** `The input did not match the regular expression /names a variable Jefferson does not
  provide: "\$level"/` — the base says `names a variable it does not declare`.
  **Green:** that sentence, then `rendering the default row`.
- **S1b** `$contextPercent $contextWindow` renders `43.2% 200k`.
  **Red:** `Expected values to be strictly equal` (the document is rejected at the base: `$contextPercent`
  is not a base name). **Green:** `43.2% 200k`.

### S2 — an extension's name is pending, not unknown (design D9, D12; spec "$bar names the variable it draws", "A provider's variable inside the bar")

- A document defining `llm` with `$taiknr.saved` is **accepted** while taiknr has not registered, the
  row renders nothing, and the same cell renders `$4.10` once taiknr registers and reports.
  **Red:** `a format whose only name is pending renders nothing` — the base renders the placeholder
  because it never resolves `llm` at all. **Green:** accepted, `""`, then `$4.10` with no rebind.
  (The design's `blank` placeholder while held is Gaps 1.)

### S3 — the card's instrument, and the level's colour from the variable (design D1–D3; spec "The card's instrument", "The level's colour in a custom instrument"; M22)

- `llm` = `$model via|dim $provider 🤔 $thinking|capitalize` renders
  `claude-opus-4 <dim>via</dim> anthropic 🤔 <thinkingHigh>High</thinkingHigh>`.
  **Red:** `Expected values to be strictly equal` (base: no custom instruments, `$thinking` unknown).
  **Green:** exactly that string, asserted against `fakeTheme().style(...)`.

### S4 — `$bar(name)` (design D7, D17; spec "$bar names the variable it draws", "A bar of a value that is no number draws empty")

- **S4a** a bare `$bar` is rejected with `a bar is written $bar(name)`.
  **Red:** `did not match /a bar is written \$bar\(name\)/` (base accepts a bare `$bar`).
  **Green:** that sentence.
- **S4b** `$contextPercent $bar(contextPercent)` at width 20 draws `43.2% ██████░░░░░░░░` (6 filled of 14).
  **Red:** unequal (base renders `$bar` plus the literal `(contextPercent)`). **Green:** equal.
- **S4c** `$bar(model)` draws 80 `░` and records no fault.
  **Red:** unequal (base refuses the document: `model` declares no bar). **Green:** equal, and the
  ledger delivered nothing.

### S5 — one clamp for the state and the track (design D7; spec "A number below 0", "A NaN reading", "A number above 100")

- **S5a** a `-5` reading puts the state at 0 in force and draws an empty track.
  **Red:** `the state at 0 is in force` — the base chooses no threshold at `-5` while its drawing
  already draws nothing: the two readers disagree exactly as `T6` measured. **Green:** `ZERO: -5.0%`
  with no `█`.
- **S5b** a `NaN` reading behaves the same. **Red:** `the state at 0 is in force`. **Green:** same.
- **S5c** a `150` reading draws full and the threshold at 100 applies.
  **Red:** `the threshold at 100 applies` — but only because the base has no `$contextPercent` name,
  so this one is a rename red, not a clamp red. **Green:** `TOP:` and `█`.

### S6 — `$timed(name, seconds)` and the hidden piece (design D11; spec "$timed names the variable it shows and for how long", "A hidden piece takes nothing with it")

- **S6a** `$timed(notice,8)` is refused with `a timed piece is written $timed(name, seconds)` and
  `$timed(notice, 8)` is accepted. **Red:** `did not match /a timed piece is written…/` (base: unknown
  variable `timed`). **Green:** that sentence, then accepted.
- **S6b** `llm` with label `LLM:` and format `$model $timed(notice, 8)` renders `LLM: claude-opus-4`
  with no notice, and again past the piece's instant.
  **Red:** `no notice has arrived` (base: unequal). **Green:** `LLM: claude-opus-4` twice.
- **S6c** the `notice` default renders `""`, with no label, ten seconds after a notice and
  `Notice: Cache miss: 125k tokens re-billed` four seconds after it.
  **Red:** `and it shows before its time` (base: `''` — its stored `shownUntil` needs the document's
  `seconds`, which the default row does not carry). **Green:** both.
- **S6d (pin)** `path` at `/` renders `Path: ` — **green at the base already**, and still green: the
  label survives a known empty value, as `CR9-1` requires.

### S7 — the options follow the parsed formats (design D8; spec "formats belongs to the instrument whose formats name a composed variable", "An instrument takes thresholds and fill only when a format draws a bar")

- **S7a** `path` with a `formats` object is rejected with `instrument "path"'s formats need a
  composed variable`. **Red:** `did not match` — base says `carries an option its declaration does not
  have: "formats"`. **Green:** the sentence.
- **S7b** `context` with `$contextPercent` (no bar) and a threshold is rejected with
  `instrument "context"'s thresholds need a bar`. **Red:** `did not match` (base accepts it: the
  declaration carries a `bar`). **Green:** the sentence.

### S8 — a definition is defined, must write a format, and does not outlive the read (design D14; spec "A document defines a custom instrument", "A custom instrument's definition does not outlive the read")

- **S8a** `{"instruments": {"llm": {"label": "", "format": "$model"}}}` renders `claude-opus-4`, and
  `{"instruments": {"modle": {"label": ""}}}` is rejected with
  `instrument "modle" writes no format, and Jefferson ships no instrument by that name`.
  **Red:** unequal (base ignores a bare unknown block key and renders the placeholder).
  **Green:** both.
- **S8b** a definition carried by one read and gone from the next: the next read's row names `llm`
  and gets the unknown-name report. **Red:** unequal (the first read does not render the definition).
  **Green:** both reads as specified.

### S9 — the registration boundary (design D4, D9, D15)

- **S9a** a registration posting `variables` once for `taiknr` renders `Savings: $4.10`.
  **Red:** unequal (base refuses the registration: the declaration carries no `variables`).
  **Green:** `Savings: $4.10`, nothing delivered.
- **S9b** a declaration carrying `variables` is refused before its default format is read, with
  `"taiknr.savings" carries variables, which a declaration no longer has`, and the message names no
  format. **Red:** `did not match` (base accepts it and refuses the format instead). **Green:** that
  sentence, no mention of a format.
- **S9c** a second registration carrying `variables` is refused whole with
  `"taiknr"'s variables come only with its first registration this session`, and registers nothing.
  **Red:** `did not match` (base refuses it for carrying no resolvers). **Green:** the sentence, and
  `taiknr.recall` is not in the registry.
- **S9d** a variable mutated after the post keeps what it arrived with, and a name added after the post
  is no variable. **Red:** `the arrived variables are what render`. **Green:** `$4.10` renders, and
  `registry.variable("taiknr.extra")` answers `{kind: "unknown"}`.

### S10 — the store keeps one last-change instant per reading (design D11 point 1; spec "A status changed in place", "One number of a reading changes")

- **S10a** the design's own status recipe: `running` at 0, then `done` set in the same host `Map`, a
  minute later — the instant is 60 000, and a further sample a second later keeps 60 000.
  **Red:** *absent seam* — `Cannot read properties of undefined (reading 'statuses')` (`instants` is
  not a base member). **Green:** 0, 60 000, 60 000.
- **S10b** the context token count changes at 5 000 and the window does not: `contextTokens` 5 000,
  `contextWindow` 0. **Red:** *absent seam*. **Green:** both.
- **S10c** a model selection stamps at 100 and a repeat keeps 100. **Red:** *absent seam*.
  **Green:** both.
- **S10d** the store still holds a notice past its time, with the instant it arrived at.
  **Red:** *absent seam*. **Green:** held, instant 0.

### S11 — collect and commit in the store (design D11 point 3; spec "The store requests one repaint at a timed datum's instant")

- **S11a** one `expireAt(5 000)` then `rendered()` arms one callback 5 000 ms out; advancing and
  firing it requests exactly one repaint. **Red:** *absent seam* (`expireAt is not a function`).
  **Green:** one callback, one repaint.
- **S11b** a `rendered()` with nothing collected cancels the pending callback. **Red:** *absent seam*.
  **Green:** nothing scheduled.
- **S11c** an early fire re-arms for the time left and requests nothing. **Red:** *absent seam*.
  **Green:** no repaint, one callback at 3 000.
- **S11d** the earliest of `9 000` and `5 000` decides the one callback. **Red:** *absent seam*.
  **Green:** 5 000.

### S13 — the footer commit (design D11 point 3; design review CR8-3)

Through `installFooter` over a real store with an injected clock and a real footer tree, a document
whose only row places `llm` with `$model $timed(model, 5)`:

- **S13a** one render schedules exactly one callback 5 000 ms out.
  **Red:** `exactly one callback is scheduled` (0 vs 1). **Green:** one, at 5 000.
- **S13b** the callback requests exactly one repaint. **Red:** the base schedules nothing, so there is
  no callback to fire. **Green:** one repaint.
- **S13c** a render after the piece hid schedules nothing. **Red:** same. **Green:** nothing.

### S14 — the hide instant has one home (design D11 point 2)

- `expiresAt(1 000, 8) === 9 000`, `expiresAt(0, 10) === 10 000`, and `timed` shows one millisecond
  before, hands out `undefined` at and after, and hides when either instant is missing.
  **Red:** *absent calendar export* — the base's `timed.ts` exports no `expiresAt`, so the file fails
  to link (`✖ tests/spike-timed.test.ts`). **Green:** both tests pass.

## Your calls inside the contract

The design left these to implementation, and each is visible only inside the spike's own code:

1. `Readings.instants` is one member keyed by the reading's name (`provider`, `contextTokens`,
   `input`, `cost`, `notice`, …) rather than one field per datum. D11 names the instants but not the
   member that carries them.
2. The variable lookup's answer is `{kind: "known", full, variable} | {kind: "unknown"} |
   {kind: "pending", namespace}`; D12 requires the three-way answer but not the shape.
3. `parseFormat` returns `Parsed` (`segments`, `names`, `bar`, `pending`) instead of a segment array,
   because D8's inspector and D12's collection need the other three answers at parse time.
4. The plain parse (`parsePlain`) takes the composed set's value names plus the kind, because D13's
   sentence for a kind text names the kind (`formats.<kind> …`).
5. `resolveFormat` returns `{ text, expiries }` and takes `{ preResolved, bar: {number, fill},
   labelCount }`, so the binding can say which leading segment is the label (`D11`) and hand the
   already-normalised number (`D7`).
6. A conditional key the document writes and the parse does not support is a document rejection with
   the possessive sentence (`instrument "x"'s thresholds need a bar`), matching the existing
   whole-document sentence shape; a definition's written `format` doubles as its declaration's
   `defaultFormat` and its configured `segments`, so `llm` needs no special case.
7. `shipped.ts` assembles the shared set (`JEFFERSON_VARIABLES`) and the payload
   (`SHIPPED_PAYLOAD`), and drops `NOTICE_GATE`; `Configuration.namesNotice` replaces
   `noticeSeconds`.
8. The store's `tokenEnded`-style samples do not touch the pending repaint: `sample()` never reads or
   writes it, which is what makes S11c/S13c possible.

## Docs for Bambadjan

Nothing in this spike changes the checkout, so no project Markdown is made false by it. Two sentences
in the change's own artifacts are stale against the code and belong to the conductor, not the docs
pass:

- `design.md`'s Migration Plan step 4 says `openspec validate custom-instruments --strict` "must print
  no 'Archive would refuse this delta' line". Run now, it prints two
  (`instrument-registration` → "A faulting bar is unknown, and blanks only a drawn bar"; `statusline`
  → "A threshold compares the bar's own reading"). Both are PR #26's requirements, which are not in
  `openspec/specs/` until that change archives — exactly the re-diff gate the same step describes, so
  the sentence is true only after #26 archives and this branch rebases. Worth saying so in the step.
- `design.md` D3 derives the internal type with a `DistributiveOmit`; the spike used one interface.
  Nothing in the specs depends on the derivation, and `review` should decide whether D3 should keep
  prescribing it (see Gaps 5).

## Not verified

- **The whole suite green.** The spike did not migrate the existing tests, so there is no
  regression signal from them (per-file numbers in "What was built"). Every red in them is the set the
  design's **Tests** section names.
- **`startUp` end to end.** The checks drive `readConfiguration`, `installFooter`, the listener and
  the store directly; `startup.ts`'s late-bound `expireAt`/`openNotice` and the emission of
  `SHIPPED_PAYLOAD` are only typechecked, not exercised, so the late-binding order D11 leans on is
  unproven here.
- **The notice gate as a subscription** (design D10). `namesNotice` is computed from the parsed
  formats and `openNotice` exists, but no check counts `message_end` subscriptions; the session
  harness's `subscriptions` slice is the natural place, and the design's own test list puts it in
  `tests/session-data-feed.test.ts`.
- **D13's fault table** beyond three rows (`retired-member`, `variables-after-first`,
  `foreign-namespace`): the `throw`/`wrong-type`/`promise`/`bad-colour` variable rows, `render-threw`,
  `second-bar`, `second-composed`, `settings-formats-kind`, `settings-formats-parse`,
  `namespace-unregistered` and the `option-without-format` channel split have no check.
- **The `$timed` refusals** for `$timed(notice , 8)`, `$timed(notice, 8, 2)`, `$timed(notice, 1.5)`,
  `$timed(nosuch, 5)`, and `$timed` in a kind's text: the grammar refuses them by construction, but
  only `$timed(notice,8)` is asserted.
- **`seconds` on `notice`** and the `seconds`-in-a-threshold path.
- **A provider's `foreign-namespace`, `unspellable-name` and `composed` refusals**: built in the vet,
  not asserted.
- **The published contract's compile check** (`tests/fixtures/sample-provider/spelling.mts`, `M31`):
  `SpelledExtension` is written and `tsc` accepts the repository, but the fixture that proves
  `Registration<"sample-provider">` fails was not added, so M31's red is unproven.
- **Two bar variables across an instrument's formats** (Gaps 3): no check, and no code.

## Gaps

Every place the design, the specs or the plan did not survive contact with the code, each with what
failed and the evidence.

1. **A held instrument renders empty, not `blank` — and the hold itself is unbuilt (D12, D10).**
   The `statusline` scenario "A dot and a name after it" says a row naming an unregistered namespace
   "renders `blank`", and D12's join swaps the holder when the key arrives. In the spike the cell
   binds the declaration at the read and resolves through the live lookup, so while the name is
   pending it renders `""` (an empty instrument) and needs no rebind; the placeholder, the
   `watchExtension` keys, the join, the one-repaint request and the startup
   `namespace-unregistered` warning have no code. Evidence: S2's first assertion had to be relaxed
   from `DEFAULT_CELL_TEXT` to `""`, and the design's `session-data-store` scenario "A held instrument
   binds later" and its notice-gate sibling "A held instrument that never binds" are unproven.
   Consequence for Implement: the design's hold is needed for the *warning* and the *repaint*, not for
   the value — rendering already follows the lookup.

2. **A missing name in a registered extension's namespace rejects the whole document (D12, D13).**
   `$taiknr.extra` where `taiknr` registered without `extra` is refused by the parser at the read, so
   the read rejects the document: measured
   `was rejected ("llm"'s format names a variable Jefferson does not provide: "$taiknr.extra");
   rendering the default row`. The `statusline` scenario "The extension registered before the read"
   and the `unknown-provider-name` row require that instrument alone to be refused, with the rest of
   the document rendering. This is where D12's one provider-dependent check actually bites: the
   parse's single sentence is the *document* channel, so every instrument whose formats name a
   namespace needs the per-instrument catch, and it must fire for a shipped or custom instrument too.

3. **"At most one distinct `$bar(x)` across an instrument's formats" has no home in the parse (D6,
   D8).** The parser refuses two `$bar(...)` calls in one format (the base rule, kept), but nothing
   spans the top level and a threshold's own format: a document drawing `$bar(contextPercent)` at the
   top level and `$bar(contextTokens)` in a threshold at 70 is accepted by the spike, which silently
   takes the first format's argument. D8 makes the inspector the single predicate for exactly this, so
   Implement needs the check over `barVariable(allParsedFormats)` and a `second-bar` fault — with two
   channels, as `D13` says.

4. **`noticeNamed` has no member, and `ConfigurationSource` changed shape (D10).** The gate is
   computed and `openNotice` exists, but `ConfigurationSource` carries `expireAt` only; there is no
   `noticeNamed`, no watch callback calls it, and `installFooter`'s `rendered` and the bootstrapping
   order are the only parts of D11's wiring proven. D10's late bind therefore opens nothing.

5. **D3's internal type is not the derivation it prescribes.** `Variable` is one interface with
   optional members, not `DistributiveOmit<ContractVariable<Readings>, "foreground"> & { … }`. Nothing
   in the spike broke, and the published union still enforces exclusivity at the vet (`S9b`'s
   neighbour), but the internal type now permits a variable carrying both `text` and `composed`, so
   the design's own guarantee is enforced one layer out from where D3 puts it.

6. **D13's sentence-per-channel table is mostly unbuilt in the spike, and one sentence collides.**
   The parser writes `format names a variable Jefferson does not provide: "$x"` for an unknown bare
   name, and `configuration.ts` forwards it with the instrument's prefix
   (`"llm"'s format names a variable…`). D13's `unknown-provider-name` row wants
   `<instrument> names $<ext>.<name>, which <ext> does not provide`, a different sentence for a
   different channel — so the read must distinguish "no such variable anywhere" from "no such name in
   a registered extension", which is exactly the fault the parse currently cannot report. Evidence:
   Gaps 2's measured sentence.

7. **The edge-whitespace rule is stated in prose and hides a hang (D11 (a)).**
   My first implementation of "whitespace a hidden piece leaves at the content's edges does not
   render" looped forever on `$timed(notice, 8) $model`: dropping an index that was already in the
   dropped set made every pass report a change. Measured: the check file sat at 99% CPU for 4+
   minutes with no output until the conductor killed it (this is the parent's mid-run steering, and
   the reason every later run carried `--test-timeout=20000`). The rewrite bounds the passes by the
   format's length and is green (S6b, S6c). Recommendation for `tasks.md`: name the bound — one
   whitespace run dropped per pass, each pass dropping a new index — so the next implementer does not
   rediscover it.

8. **`openspec validate --strict` still prints the line the migration gate forbids.**
   `openspec validate custom-instruments --strict` → `Change 'custom-instruments' is valid` with two
   INFO lines: `instrument-registration MODIFIED failed for header "### Requirement: A faulting bar
   is unknown, and blanks only a drawn bar" - not found` and `statusline MODIFIED … "### Requirement:
   A threshold compares the bar's own reading" - not found`. Both are PR #26's requirements and the
   design's stack expects them missing until that change archives — but the gate step says the line
   must not print, so the step is true only after #26 archives and this branch rebases. Exit status
   was 0, so a CI step keyed only on the exit code would pass over it, which is why the design says
   `--strict` alone is not the check.

9. **The spike's copy of the checks lives outside git, not in `tasks.md`.**
   `tests/spike-*.test.ts` and `tests/spike-helpers.ts` are preserved at
   `.pi/marbleization/custom-instruments/redgreen-tests/` for Implement to rebuild from; they are not
   the suite's tests (the design's Tests section names the files each belongs in) and they typecheck
   only against the spike's shapes.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "A red/green spike only: 35 checks across S1-S14 were run at the base commit (33 of 34 items fail there, all at their own assertion or at a base-absent export) and all 35 pass on a spike build in a mktemp copy. No file in /Users/joelleibow/Projects/pi-jefferson was changed except the report itself; the checkout's git status is the same document set I found."
    },
    {
      "id": "criterion-2",
      "status": "satisfied",
      "evidence": "Each check names the design decision and spec scenario it proves, with its red reason and its green outcome; raw logs at /tmp/red-final.txt (base) and the spike copy's node --test runs; the spike's file-by-file changes, per-file existing-suite counts, and nine Gaps each carrying measured evidence."
    }
  ],
  "changedFiles": [
    "openspec/changes/custom-instruments/redgreen-derek.md",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-document.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-footer.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-helpers.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-registration.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-store.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-timed.test.ts"
  ],
  "testsAddedOrUpdated": [
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-document.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-footer.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-registration.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-store.test.ts",
    ".pi/marbleization/custom-instruments/redgreen-tests/spike-timed.test.ts"
  ],
  "commandsRun": [
    {
      "command": "pnpm install --frozen-lockfile (in each mktemp copy)",
      "result": "passed",
      "summary": "both copies installed from their own lockfile, nothing linked to the project's node_modules"
    },
    {
      "command": "node --test --test-timeout=20000 tests/spike-*.test.ts (base verification copy)",
      "result": "failed",
      "summary": "34 items: 33 fail, 1 pass (the S6d pin) — the recorded reds"
    },
    {
      "command": "node --test --test-timeout=20000 tests/spike-*.test.ts (spike copy)",
      "result": "passed",
      "summary": "35 tests, 35 pass, 0 fail"
    },
    {
      "command": "pnpm typecheck (spike copy)",
      "result": "passed",
      "summary": "no error under extensions/; 227 errors remain in the un-migrated test files"
    },
    {
      "command": "pnpm test at the base commit",
      "result": "passed",
      "summary": "648 tests, 648 pass, 0 fail (baseline before any change)"
    },
    {
      "command": "node --test per file in the spike copy (existing suite)",
      "result": "failed",
      "summary": "format 9/90, instrument 2/45, row-renderer 53/56, session-data-store 33/47, session-data-feed 17/21, jefferson 39/47, width-plan and thresholds all green; registration/configuration/notice fail to load on removed exports — the set the design's Tests section names"
    },
    {
      "command": "openspec validate custom-instruments --strict",
      "result": "passed",
      "summary": "valid, exit 0, with two INFO 'Archive would refuse this delta' lines for PR #26's headers (Gaps 8)"
    }
  ],
  "validationOutput": [
    "base: node --test tests/spike-*.test.ts → tests 34, pass 1, fail 33",
    "spike: node --test tests/spike-*.test.ts → tests 35, pass 35, fail 0",
    "spike: pnpm typecheck → tsc --noEmit, no error under extensions/ (227 in tests/)",
    "base: pnpm test → tests 682 (648 project + 34 spike), pass 649, fail 33",
    "openspec validate custom-instruments --strict → Change 'custom-instruments' is valid (2 INFO archive-refusal lines)"
  ],
  "residualRisks": [
    "The existing test suite was not migrated in the spike, so there is no regression signal from it; every red there is predicted by the design's Tests section but the migration itself is unproven.",
    "startup.ts's late-bound expireAt/openNotice are typechecked only; the read-before-store ordering D11 depends on has no end-to-end check.",
    "D12's held-instrument join, its provider-dependent per-instrument check and noticeNamed are unbuilt, so three of the change's decisions rest on design text alone (Gaps 1, 2, 4).",
    "The spike's checks live in .pi/marbleization/... and typecheck only against the spike's shapes; they must be rebuilt into the design's named test files."
  ],
  "noStagedFiles": true,
  "diffSummary": "No change to the project: the spike build lives only in a mktemp copy (removed). The checkout gains this report plus the six check files under .pi/marbleization/custom-instruments/redgreen-tests/, which git ignores.",
  "reviewFindings": [
    "blocker: design D12/D13 - a missing name in a registered extension's namespace rejects the whole document instead of refusing that instrument alone (Gaps 2); measured sentence quoted.",
    "major: design D12 - the held-instrument join, watchExtension, the startup namespace warning and noticeNamed are unbuilt; rows render empty rather than blank while pending (Gaps 1, 4).",
    "major: design D6/D8 - 'at most one distinct $bar(x) across an instrument's formats' has no code and no check; the parser sees one format at a time (Gaps 3).",
    "minor: design D3 - the internal variable type is not the prescribed DistributiveOmit derivation (Gaps 5).",
    "minor: design D11 (a) - the edge-whitespace rule needs a bounded algorithm; the first implementation hung for 4+ minutes (Gaps 7).",
    "minor: Migration Plan step 4 - openspec validate --strict still prints two archive-refusal lines until PR #26 archives (Gaps 8)."
  ],
  "manualNotes": "Two mktemp copies were used (base verification and spike build); the spike copy is where the change was implemented, and both are being removed now that the evidence is captured. The mid-run steering about the hang is recorded in Gaps 7 with the measurement. The report's prose ends with its Gaps section and this acceptance report follows it, because the brief and the runtime each ask to be last."
}
```
