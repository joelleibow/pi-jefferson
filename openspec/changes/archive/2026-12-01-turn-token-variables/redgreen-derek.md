# Red/green spike: turn-token-variables

Twenty-three checks and one compiler check, each red at the base for the reason the design or a delta
scenario gives and green with the change `design.md` specifies. Three of them are pins (already green
at the base) and say so; one (`A24`) is the compiler's own check that the new field is required.

No model call was spent, no commit was made anywhere, and the checkout at
`/Users/joelleibow/Projects/pi-jefferson` was not changed.

## How the spike ran

**Base.** `HEAD` of `turn-token-variables` is `f559154` ("Format a variable's number with modifiers,
and ship a spacer (#29)"), release 0.19.0, with this change's documents untracked on top. The base
tree is therefore `git archive f559154` from that branch plus `openspec/changes/turn-token-variables/`
copied in, which is exactly what the branch holds.

**The copy.** `mktemp -d` → `/tmp/ttv-spike.KlLuiu/pi-jefferson`, a full copy of that tree, made its
own git repository on branch `turn-token-variables` with one base commit (`base:
turn-token-variables documents on f559154`), so every red and green below is a diff against the base
commit and nothing touches the original checkout. Dependencies were installed **inside the copy**
with `pnpm install` (pnpm 12.17.0, 125 packages reused from the shared store,
`@earendil-works/pi-coding-agent` and `pi-tui` 1.4.0, TypeScript 7.0.2). The original checkout's
`node_modules` was never linked to or written.

**Commands**, all run in the copy with the project's own scripts:

```
pnpm typecheck
pnpm test
openspec validate turn-token-variables --strict
```

**Base state, before any test I wrote:** `pnpm typecheck` clean, `pnpm test` 915 tests, 915 pass, 0
fail.

**Red state, after the tests and only the tests:** `pnpm test` 935 tests, 910 pass, 25 fail;
`pnpm typecheck` 48 errors across the eight test files that build a `Readings` literal
(`tests/session-data-store.test.ts` 33, `tests/format.test.ts` 5,
`tests/instrument.test.ts` 4, `tests/configuration.test.ts` 2, `tests/variables-report.test.ts` 1,
`tests/row-renderer.test.ts` 1, `tests/hidden-edges.ts` 1, `tests/fixtures/machine-locale.ts` 1) —
the design's own claim that the required field breaks every hand-built literal, measured.

**Green state, after the change the design specifies:** `pnpm typecheck` clean, `pnpm test` 935
tests, 935 pass, 0 fail; `openspec validate turn-token-variables --strict` says "Change
'turn-token-variables' is valid".

**The change that turned them green**, per `design.md`'s Module & File Placement and nothing beyond
it: `ResponseUsage` and the `Readings` field, the four `INSTANT_NAMES` entries after
`cacheWriteTokens`, the scan's second result, the per-count stamping block and the widened
`turnEnded()` comparison in `data/session-data-store.ts`; the five declarations and the header in
`components/variables/tokens.ts`; the retired table title in `components/variables/cost.ts`; the
count in `shipped.ts`. No new file, no new subscription, no new dependency, no provider or contract
change.

Labels are by subject, not file order: `A1`–`A14` the store, `A15`–`A20` the variables, `A21`–`A23`
the set-wide pins the change shifts, `A24` the compiler.

---

## Store checks — `session-data-store`'s "The store holds the latest response's usage"

### A1 — A session's first response

- **Expectation** (scenario "A session's first response"): "the store holds that message's input,
  output, cache-read and cache-write counts". Counts 100/50/20/10.
- **Red:** `AssertionError … + undefined - { cacheRead: 20, cacheWrite: 10, input: 100, output: 50 }`.
- **Green:** the same assertion passes with the four counts.

### A2 — Before any response (pin)

- **Expectation** (scenario "Before any response"): "the store reads the latest response's usage as
  unknown, distinguishable from four zeros".
- **Green at the base**, so a pin: at the base the datum does not exist, so reading it answers
  `undefined`, which is the assertion's first half; the second half (`notDeepEqual` to four zeros) is
  also vacuously true there. It stays green after the change, which is what makes it worth keeping:
  the value is `undefined` rather than a zeros object.

### A3 — A later response replaces it

- **Expectation** (scenario "A later response replaces it"): "the store holds the second's counts and
  not the first's".
- **Red:** the assertion for 7/3/1/2 gets `undefined`.
- **Green:** passes. The fixture moves `leafId` with the append, as the host does — the scan is keyed
  on it (spec "A turn boundary": "the leaf id the host reports has moved"). My first draft of this
  test and of `A7` did not move the leaf and read the cached first result; the store was right and
  the fixture was wrong. Recorded in Gaps as my own slip, not a design failure.

### A4 — A latest response carrying no usage (pin)

- **Expectation** (scenario "A latest response carrying no usage"): "the store reads the latest
  response's usage as unknown, not the earlier one's counts, and the read does not throw".
- **Green at the base** — vacuously, since no datum is held — and green after, where it is a real
  assertion: the walk sets the datum to `undefined` when the last assistant message carries no
  usage, rather than leaving the earlier response's counts.

### A5 — Between two turns

- **Expectation** (scenario "Between two turns"): "the store still holds the earlier response's
  counts, because the latest response the session holds is still that one".
- **Red:** the second sample's assertion gets `undefined`. **Green:** both samples hold 100/50/20/10.

### A6 — A tool result carrying usage

- **Expectation** (scenario "A tool result carrying usage"): "the store still holds the response's
  four counts alone, because the session totals are what count those". Entries: the response, a tool
  result, a `usage` entry, a compaction and a branch summary, each carrying usage.
- **Red:** `undefined`. **Green:** 100/50/20/10, while the session totals in the same file still count
  all five sources.
- **Deliberate break:** widening the turn selection to `assistant || toolResult` turns `A6` red at its
  assertion (`{ input: 7, … }` instead of the response's counts), and `A8` red beside it; restored, the
  suite is green.

### A7 — A turn that reports zeros

- **Expectation** (scenario "A turn that reports zeros"): "the store holds four zeros, so the figures
  replace the previous response's rather than keep them".
- **Red:** `undefined`. **Green:** `{ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }`.

### A8 — A session replacement

- **Expectation** (scenario "A session replacement"): "the store holds that message's counts, because
  it re-seeds its usage-derived datums from the session's entries". A new `sessionId`, entries holding
  a response followed by a tool result and a compaction.
- **Red:** `undefined`. **Green:** 30/20/10/5.

### A9 — A branch move

- **Expectation** (scenario "A branch move"): "the store keeps the counts it held, because the latest
  response is the last assistant message in append order, whichever branch the leaf is on". The leaf
  moves and no entry is appended.
- **Red:** `undefined`. **Green:** 100/50/20/10.

### A10 — A turn boundary changing only the latest response's usage

- **Expectation** (repaint spec, scenario "A turn boundary alters only the latest response's usage"):
  "the token and cost totals are what the store last read and the latest response's counts are not".
  One turn boundary, totals identical (an all-zero response adds nothing), datum moves.
- **Red:** `AssertionError: the response moved though the totals did not — 0 !== 1`.
- **Green:** one repaint.
- **Deliberate break:** narrowing `turnEnded()` back to the totals alone (the base's comparison) turns
  `A10` and `A11` red at exactly those assertions; restored, green.

### A11 — A turn boundary brings the session's first response

- **Expectation** (repaint spec, scenario "A turn boundary brings the session's first response"): "the
  store read the latest response's usage as unknown, and the host reports a turn boundary whose
  appended response reports all-zero usage, so the token and cost totals are what the store last
  read" → a repaint is requested, "because unknown to a value is a change".
- **Red:** `0 !== 1`. **Green:** one repaint, and the sample holds four zeros.

### A12 — No held datum changes (pin)

- **Expectation** (repaint spec, scenario "No held datum changes"): "the store receives an update that
  alters no datum the store holds" → no repaint.
- **Green at the base** and green after: the widened comparison must not turn an unchanged reading
  into a repaint.

### A13 — Each turn count is stamped by its own change alone

- **Expectation** (design D8): "Example: a response with input 10 and output 5, then one with input 20
  and output 5. `turnInputTokens` is stamped, `turnOutputTokens` keeps its instant."
- **Red:** `Property 'turnInputTokens' does not exist` at the assertion (the instant list has no turn
  members), then `undefined !== 0`.
- **Green:** first sample stamps all four at 0; the second stamps the input at 1 000 and leaves the
  output at 0; a third sample keeps both.
- **Deliberate break:** stamping all four whenever any of them changes turns `A13` red at "the output
  did not — 1000 !== 0"; restored, green.

### A14 — A change to or from unknown stamps all four

- **Expectation** (design D8): "Unknown differs from every value and equals only unknown, and before
  the first sample the previous copy is unknown. So a change to or from unknown stamps all four, and a
  session whose first sample reads unknown keeps its creation instant."
- **Red:** the same missing-instant error, then `undefined !== 0`.
- **Green:** creation instant kept while unknown; all four stamped when the first response arrives
  (2 000); all four stamped when a later assistant message carries no usage (4 000).

### A25 — One walk, both datums

- **Expectation** (scan-once spec, scenario "Two renders over one session's entries"): "the host's
  entries are scanned once, and both renders read the same totals and the same latest response's
  usage". The existing scan-once test is extended to assert the second datum's object identity.
- **Pin:** green at the base (both answers `undefined`), and the assertion becomes real after the
  change. `calls.entries` stays 1.

---

## Variable checks — `statusline`'s "Five turn versions of the token totals"

### A15 — A turn's counts

- **Expectation** (scenario "A turn's counts"): "each variable hands out its own count, compactly, and
  `$turnTotalTokens` hands out their sum, 28,000, compactly, as the session totals hand out the
  session's". Store counts 4 000 / 1 200 / 22 000 / 800; format naming all five.
- **Red:** `Error: format names a variable Jefferson does not provide: "$turnInputTokens"` — the
  refusal an absent name produces at the parse the render runs.
- **Green:** `"4.0k 1.2k 22.0k 800 28.0k"`.
- **Deliberate break:** making `$turnTotalTokens` add only `input + output` turns `A15` red at its
  assertion (`"4.0k 1.2k 22.0k 800 17.0k"`); removing the `turnCacheWriteTokens` declaration turns it
  red at the parse; both restored.

### A16 — The session totals stay

- **Expectation** (scenario "The session totals stay"): "it hands out the sum over every usage-bearing
  entry, as it does today, and the turn variables do not change it".
- The totals half is a **pin** — the totals cases hold it today — and the turn half is red at the base
  (`$turnTotalTokens` refused at the parse).
- **Green:** `"126k 28.0k"`: 100 000 + 20 000 + 5 000 + 1 000 over the session, 28 000 over the
  response.

### A17 — Before the session's first response the instrument renders nothing, label included

- **Expectation** (scenario "Before the session's first response"): "that instrument renders nothing,
  label included, because only a variable the format names can blank it".
- The unknown half is a **pin** (the base blanks it for the other reason, an unknown name); the known
  half is red.
- **Green:** `""` for the unknown datum, `"Turn: 118k"` for a held one — the label comes back with the
  value.

### A18 — A turn count's number

- **Expectation** (scenario "A turn count's number"): "`tokens` is configured with `label: ""` and the
  format `$turnTotalTokens|group`, the latest response's four counts sum to 117986, and the locale is
  en-US" → "the row renders `117,986`".
- **Red:** the refusal at the parse. **Green:** `"117,986"`.

### A19 — A turn total timed

- **Expectation** (scenario "A turn total timed"): "a later response changes the output count while the
  other three stay. The first shows the new total for five seconds from that change, because the sum
  counts from the latest change among the four counts it adds, and the second does not show again,
  because its own count did not change." Instants: input 0, output 10 000, the two cache counts 0;
  rendered at 12 000 and at 15 000.
- **Red:** the refusal at the parse. **Green:** the sum shows `"30"` at 12 000 and `""` at 15 000; the
  input, whose own change is 10 000 ms old, shows nothing at 12 000.
- **Deliberate break:** pointing `$turnTotalTokens`'s `changedAt` at its own input instant turns `A19`
  and `A23` red at their assertions; restored, green.

### A20 — The datums the variables use

- **Expectation** (modified requirement, scenario "The datums the variables use"): "every datum a
  variable shows or derives its text or a form from is one the store holds, and the store holds no
  datum that no variable uses". Every variable's `text`, `number`, `changedAt`, every form and every
  composed select and value is run over a `Readings`-shaped Proxy that throws on a key the store does
  not hold and records every key read; the recorded set is compared with the keys of the `unknown`
  literal.
- **Red:** `AssertionError: every datum the store holds is one a variable uses — + [ 'latestResponseUsage' ] - []`.
- **Green:** no key unread, and no read of a key the store does not hold.
- One exclusion, stated in the test: `sampledAt` is the render's own instant rather than a datum a
  variable shows; a `$timed` piece reads it, and `A19` is what proves that.

---

## Set-wide checks the change shifts

### A21 — `/jefferson` lists the five turn lines between `$totalTokens` and `$cost`

- **Expectation** (design D7): "Declaration order is set order, so `/jefferson` lists the five between
  `$totalTokens` and `$cost`"; the proposal's `/jefferson` bullet says the report's code does not
  change and only its expected text moves. The pinned table in `tests/variables-report.test.ts` gains
  the five rows in that position and the name column widens to the longest name the set carries
  (`$turnCacheWriteTokens`, 21 columns + the report's two-space gap).
- **Red:** the actual report has no turn lines and a narrower column. **Green:** the pinned table
  matches, and the `$model` line in "The Shows column" is re-padded to the new width.

### A22 — The registered set's names and the number column

- **Expectation** (design's `tests/registration.test.ts` row, and the number table's requirement "It
  MUST format exactly the names the number column … marks"): the pinned list of the set's names gains
  the five, the list of names carrying a number gains the five, and the two messages count twenty-two
  and fourteen.
- **Red:** the two arrays differ and the count message is stale.
- **Green:** both lists and both messages match.

### A23 — Each variable counts from the instant of the reading it shows

- **Expectation** (design D7 and Risks): the five turn instants sit after `cacheWriteTokens`, so
  `cost` moves from 16 000 to 20 000 and `notice` from 17 000 to 21 000 in the index-keyed
  expectations; the five turn names read their own instants and `$turnTotalTokens` the latest of its
  four (19 000 for the full set). Added: the same "latest of its four" loop the test already runs for
  `$totalTokens`.
- **Red:** `AssertionError: turnInputTokens — 'unknown' !== 'known'`.
- **Green:** all twenty-two names, and the four-count loops for both sums.
- **Deliberate break:** see `A19` — a wrong `changedAt` fails here too.

### A24 — A `Readings` literal without the new field is a compile error

- **Expectation** (design D3): "a required field, the way every reading except the notice is required
  and may be `undefined`"; "the ordered key list and the `unreadable()` guard are built from the keys
  the type and the `unknown` literal name, so an optional field would escape both".
- **Red, from the compiler:** with the tests written and the field not yet declared, `pnpm typecheck`
  reports 48 errors in the eight files the design names (list above), each a `Readings` literal
  missing the field or naming it where the type does not have it.
- **Green:** adding `latestResponseUsage` to all eight and declaring it required gives a clean
  `tsc --noEmit`. Had the field been optional, none of these eight errors would have appeared.

---

## Existing expectations that moved, and their authority

Four existing assertions and three test titles changed. Each is an expectation the design or a delta
scenario restates, never an output I reshaped code to fit:

| Where | What moved | Authority |
|---|---|---|
| `tests/session-data-store.test.ts` ordered key list | gains `latestResponseUsage` after `totals` | design D3 ("a required `Readings` field"); the placement table's ordered-key-list row |
| `tests/session-data-store.test.ts` two titles | "ten datums" → "eleven" | the placement table's disposed-store-title row; proposal Impact ("test titles and messages that count the set") |
| `tests/configuration.test.ts` instants | 17 names and indices → 22; `cost` 16 000 → 20 000, `notice` 17 000 → 21 000 | design D7 and Risks, which give both numbers |
| `tests/registration.test.ts` | 17 → 22 names, 9 → 14 numbered, two messages | the number table's requirement; the design's registration row |
| `tests/variables-report.test.ts` | the pinned table, in set order after `$totalTokens` | design D7; proposal Impact |
| `tests/cost.ts` comment, `tests/shipped.ts` comment | retired table title; seventeen → twenty-two | proposal Impact ("Code prose this change makes false"); design's rows for both files |

Nothing was weakened: no assertion was deleted, no tolerance was widened, and no test was skipped.

## My calls

Inside what the contract leaves to implementation:

1. `latestResponseUsage` is declared **after `totals`** in `Readings` and in every literal, because it
   is the second product of the same scan; design D3 fixes the field and its type, not its position.
2. `scanTotals` became `scan`, returning an `interface Scan { totals; latestResponseUsage }`, and the
   cache entry is `{ sessionId, leafId } & Scan`. Design D2 says the result "gains a second value";
   one function returning both keeps the one walk and one cache it requires.
3. The stamping uses one local predicate over `keyof ResponseUsage`, mirroring the existing
   `contextChanged` helper rather than adding a store-level helper.
4. `turnEnded()` reads `previous?.latestResponseUsage` and `current.latestResponseUsage` into two
   locals so the unknown-versus-value rule reads once.
5. The render proofs live beside the helpers that already carry them: `A15`/`A16`/`A20` in
   `tests/instrument.test.ts` (it renders through the binding and holds the `unreadable` guard),
   `A17`/`A18`/`A19` in `tests/format.test.ts` (it is the only suite whose render helper takes a
   `locale` and a `label`, which those three scenarios need). The design's placement table names
   `instrument.test.ts` for the datums test and does not name a home for the other three.

## Docs for Bambadjan

None from this spike: no Markdown file outside this report was edited, and the change's own
`design.md` carries the docs checklist (`## Gaps` below adds one line to it).

## Gaps

1. **No `tasks.md` exists in the change, and this report is not one.** `design.md`'s Migration Plan
   step 2 says "`tasks.md` carries it as one task marked Joel's", and `openspec instructions apply`
   will expect one; the change directory holds `proposal.md`, `design.md`, the delta specs, the
   council and research artifacts and no tasks. The plan step that writes `tasks.md` has not run, so
   the checks above are numbered `A1`–`A25` for it to cite, and the Joel-observed live check still
   has no task to hang on. `openspec validate turn-token-variables --strict` passes without one.
2. **The design's `tests/instrument.test.ts` row understates the test edit it needs.** It says the
   file adds the datums test "and adds the new key to the `unknown` literal (`:43-57`)". The same
   file's `seed` literal (`:32-43`) also needs the key, as every full `Readings` literal does; so do
   `tests/configuration.test.ts:37-45` and `:788-791`, which the row covers only as "where
   `pnpm typecheck` reports it". No behaviour changes — the compiler named all eight files, and the
   row's instruction to take the list from typecheck rather than by hand held exactly.
3. **The design names no home for three of the delta's render proofs.** `A17`, `A18` and `A19` (the
   label-blanking, number-column and `$timed` scenarios of `statusline`) are in
   `tests/format.test.ts`, because its render helper is the one that takes a locale and a label. The
   placement table lists that file as modified only "where `pnpm typecheck` reports it", so a reader
   working from the table alone would not expect the three tests there. Fixing the table is a
   `design.md` edit; I did not make it.
4. **The design's "the two shifted expectations" is exactly two.** `INSTANT_NAMES` with the four turn
   names after `cacheWriteTokens` gives `cost` 20 000 and `notice` 21 000 and no other index-keyed
   expectation moves; `tests/configuration.test.ts` is the only index-keyed file. Measured, and D7's
   trade-off against appending after `notice` reads correctly.
5. **The design's `shipped.ts` row and D7 hold in the code as written.** Twenty-two names, fourteen
   carrying a number, and the `/jefferson` order `… $totalTokens, $turnInputTokens …, $cost …` come
   out of the declaration order alone: `tests/registration.test.ts` and
   `tests/variables-report.test.ts` pin both without further edits.
6. **One fixture error was mine, not the design's.** `A3` and `A7` initially changed the entries
   without moving `leafId`, so the scan cache answered from the first walk. The host moves the leaf on
   every append (spec "A turn boundary"), so the fixtures now move it; no production code changed for
   them. Worth knowing for `tasks.md`: a store test that appends must move the leaf.
7. **Nothing else the design or the delta specs imply failed to survive contact with the code.** The
   store's one scan, one cache, per-count stamping, the unknown-versus-value comparison and the
   sum-of-four all behave as `design.md` states, and no provider, contract, feed, notice or report
   source file needed an edit.
