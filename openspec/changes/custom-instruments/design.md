# Design

> **Split from `custom-instruments` on 2026-11-30, and part 2 of two.** Joel split the change (*"split
> it as you see fit. See each split through to completion"*), and Michael's plan
> `.pi/marbleization/custom-instruments/split-plan.md` decided the cut. **This part assumes
> `shared-variables` (part 1)**, which merges and archives first: the shared set in
> `components/variables/`, `$bar(name)` with the one name grammar its parse shares, the provider
> contract and its lifecycle, the options that follow the parsed formats, and part 1's D20. D-numbers
> are the whole change's, so **D1, D2, D4–D7, D9, D15, D16 and D19 are part 1's design's**, and they
> are cited here rather than restated. `council.md`, `design-review.md`, `research-*.md`,
> `michael-*.md` and `redgreen-derek.md` beside this file are the whole change's history, copied
> unchanged.

## Context

The motivation is `proposal.md`'s: part 1 made the session's data one shared, namespaced set, and what
is left is what Joel's card asked for — a user composing an instrument, and a notice that any
instrument can show.

**What part 1 leaves in hand.** The registry answers a name by namespace through `variable()`, with
`watchExtension` beside `watch()`; `format.ts` parses through a lookup and reports a `Parsed` with its
`names`, `bar` and `pending`; `instrument-binding.ts` finds an instrument's one bar variable from the
inspector and normalises it once; `configuration.ts` parses an instrument's formats before it checks its
keys and holds an instrument whose names are pending; `shipped.ts` posts Jefferson's payload; and
`components/variables/` holds each datum group's names.

**What still leaks in the parts this part owns.**
- The notice path is keyed to the instrument's name (`configuration.ts:751-754`) and the store stamps a
  notice's shown-until instant from one `seconds` value (`data/session-data-store.ts:133-138`) — `T8`,
  and `michael-council-rulings.md` M3.
- Only a declaration carrying `shownUntil` is timed (`instrument-binding.ts:464-468`, `notice.ts:14`),
  and the store never hides a notice (`data/session-data-store.ts:115-117`), so no other instrument can
  honour a shared `$notice`. That is why part 1's D20 refuses it.
- A name carried in the registry survives every read (`registration.ts:113`), so a definition that
  entered it would outlive its document — `T11`.
- No reading carries a last-change instant, and nothing requests a repaint when a piece's time runs
  out.

**Constraints that bind the shape.** Those part 1 names stand — the import direction, the published
contract as types only, erasable TypeScript with `.ts` imports, ADR 0015's vocabulary, and the re-diff
gate M10 requires — plus one this part adds: it is built on part 1's code and merges after it
(Migration Plan, step 2).

Joel's rulings in `owner-rulings.md` and Michael's in `michael-council-rulings.md` decide the behaviour;
this document decides placement and mechanism only, plus O4's remainder and O8's trigger.

## Goals / Non-Goals

**Goals:**

- A document defines its own instruments, resolved from the read and gone with it.
- `$timed(name, seconds)` names the variable it shows and the seconds it shows it for, and only that
  piece hides.
- The notice path follows the parsed formats, so any instrument may show the notice and a late bind
  opens it.
- Every reading carries its last-change instant, and one pending repaint hides a showing piece without
  polling.
- Part 1's D20 retires, and its one refusal leaves no code behind.

**Non-Goals:**

- Anything part 1 settles: the shared set, the names, `$bar(name)`, the provider contract and its
  lifecycle, the key policy.
- Moving taiknr (Q1(b)), giving a provider's variable a visible time of its own (`michael-
  orientation.md` S10, left open), adding session data (S12), building the spinner card's `$working`,
  revising the 2026-11-25 provider opt-in (S9), reporting a document's refusals from `/jefferson`
  (M37), and memoising a shared provider variable across instruments (M34).
- A new capability, and any second contract kept in step with the first.

## Module & File Placement

This part adds no home and no grouping directory: every change lands in a file part 1 named, under the
rule that file queries already states.

### Modified files

| Path | What changes, and the single responsibility it keeps |
|---|---|
| `extensions/jefferson/format.ts` | The language gains `$timed(name, seconds)`: its grammar, its refusals, a `{ kind: "timed" }` segment, and a resolution that resolves a timed piece, drops the whitespace a hidden piece leaves at the content's edges, reports a format whose every piece hid, and returns the text with `expiries` — the hides of each timed piece it showed. `resolveFormat` returns `{ text, expiries }` and takes `labelCount`. Still no registry, no document, no store. |
| `extensions/jefferson/configuration.ts` | The read gains: build the read's definitions before anything resolves; compute the notice gate from the placed formats; hand `expireAt` to both `instrumentBindings` calls; call `noticeNamed` after a late bind of a placed instrument, one with a holder, whose D8 list holds `notice` (D10); and the custom-definition path D14 states. It loses `noticeGate`, `noticeSeconds`, `declaredSeconds` and the `seconds` branch, and D20's branch in `settingsFor`. |
| `extensions/jefferson/startup.ts` | The composition root supplies `expireAt` and `noticeNamed` late-bound to the live store and feed, as it supplies `repaint`; passes `rendered` to `installFooter`; and drops `noticeGate` and `noticeSeconds`. |
| `extensions/jefferson/footer-setup.ts` | The one place a footer render begins and ends: its `render` calls the store's `rendered()` after `footer.render(width)` returns, so every render commits the expiries it collected, and a render that collected nothing cancels the pending repaint. |
| `extensions/jefferson/components/instruments/instrument-binding.ts` | The seam forwards each instant the resolution returns to `expireAt`, comparing nothing itself; tells the resolution which leading segment is the label (`labelCount`); loses the whole-text `timed()` wrap and `shownUntil`, and gives the bound instrument `names`, D8's list across every state's format, beside `namespaces`, for the read's notice gate (D10). |
| `extensions/jefferson/components/visuals/timed.ts` | The timed piece: `timed` takes the text, the datum's last-change instant, the format's seconds and the render's `sampledAt`, and returns the text or `undefined`; `expiresAt` is the one computation of the hide instant. Holds no time, reads no clock, imports nothing. |
| `extensions/jefferson/components/instruments/notice.ts` (the instrument) | Its default format becomes `$timed(notice, 10)`, its `seconds` option and `NOTICE_SECONDS` go, and its `shownUntil` member goes. |
| `extensions/jefferson/shipped.ts` | `NOTICE_GATE` is deleted with part 1's D20. |
| `extensions/jefferson/data/session-data-store.ts` | One last-change instant per reading (D11 point 1), stamped as D11 point 1 states, and no stored shown-until instant; no visible time taken from the root; and two new methods, `expireAt` and `rendered`, that collect and commit its one pending repaint. Still never hides a datum. |
| `extensions/jefferson/data/session-data-feed.ts` | The feed opens the notice subscriptions on the gate the read computes or through `openNotice` when a late bind names `$notice`, and releases them with its other subscriptions; takes no visible time. |
| `extensions/jefferson/components/instruments/instrument.ts` | `shownUntil?` leaves `InstrumentDeclaration`. |
| `extensions/jefferson/components/row/row.ts` | `Cell` loses `name`, whose one reader was the name-keyed notice gate (D10). |
| `extensions/jefferson/registration-listener.ts` | The vet's D20 check becomes the inspector's `second-composed` check on a provider's default format, and the `namesJeffersonComposed` import becomes `inspectFormats` (task 3.3). |
| `extensions/jefferson/components/variables/variable.ts` | `InternalVariable` gains `changedAt?` (D3). |
| `extensions/jefferson/components/variables/model.ts`, `thinking.ts`, `context.ts`, `tokens.ts`, `cost.ts`, `session.ts`, `path.ts`, `branch.ts`, `status.ts` and `notice.ts` | Each variable's `changedAt`, reading the instant D11 point 1 names (D3). |

`components/row/row-renderer.ts` and `.../row/width-plan.ts` are **verified, not rewritten**: fill is
still decided from the parsed format of the state in force, and the piece's text is still resolved per
sample, so a hidden piece returns its columns with no change there.

"Import direction": part 1's rule stands. `format.ts` takes values from three places and types from
everywhere else: `drawBar` from `components/visuals/bar.ts`; `OWN_EXTENSION` and `splitVariableKey`
from `components/variables/variable.ts`, the exception part 1's Module & File Placement records at the
implementation gate; and, from this part, `timed` and `expiresAt` from `components/visuals/timed.ts`,
because the resolution applies the timed piece the format parsed.

### Tests

- **`tests/format.test.ts`:** the `$timed` grammar's cases, the hidden piece's edges, and `.text` on
  every `resolveFormat` assertion.
- **`tests/timed.test.ts`:** the timed visual's new inputs. It pins `expiresAt(1_000, 8)` as `9_000`,
  and that `timed` hides at exactly `expiresAt`'s instant.
- **`tests/session-data-store.test.ts`:** last-change instants, `expireAt` and `rendered`'s
  collect-and-commit, and the still-held expired notice. One test covers the store's own copy of a
  pulled reading, and it goes red on a store that keeps the host's map as the previous value: create a
  store with an injected `now` and `readStatusesFrom(() => statuses)` over one
  `Map([["job", "running"]])`; sample at `now` 0; set `job` to `done` in that same Map, advance `now` to
  60 000 and sample — the sample's statuses instant is 60 000; sample again at 61 000 with no change —
  the instant stays 60 000.
- **`tests/session-data-feed.test.ts`:** the parsed-formats gate and `openNotice`'s late open.
- **New `tests/footer-setup.test.ts`:** the commit wiring through real collaborators — a store with an
  injected `now` and a recording `schedule`, rows read from a document whose only row places `llm` with
  `$timed(model, 5)`, and `installFooter` given the store's `sample` and `rendered`. After one render
  exactly one callback is scheduled, 5000 ms out; with `now` advanced and the callback run, exactly one
  repaint is requested; a render after the piece hid schedules nothing. It goes red when
  `footer-setup.ts` never calls `rendered()`, or calls it before `footer.render(width)`. Node's mock
  timers do not mock `performance.now()` (measured), so the session harness cannot drive the instant;
  "never in a `finally`" has no real input that reaches a throwing render, so the implementation gate
  checks it in code.
- **`tests/configuration.test.ts`:** the notice hook fires only for a placed instrument. Each case reads
  a document, then calls the helper registry's `accept` for `taiknr` with a declaration `savings`:
  `{"rows": [[{"instrument": "model"}]], "instruments": {"taiknr.savings": {"format": "$timed(notice, 8)"}}}`
  leaves the helper's `notices.named` at 0; the same document with
  `"rows": [[{"instrument": "taiknr.savings"}]]` leaves it at 1. The session harness cannot carry this:
  its `subscriptions` is a slice taken at `session_start` (`tests/session-harness.ts`).
- **`tests/jefferson.test.ts`, the export pin:** its rows change for five files:
  `components/visuals/timed.ts` (`expiresAt` and `timed`), `format.ts` (without
  `namesJeffersonComposed`), `components/instruments/notice.ts` (without `NOTICE_SECONDS`),
  `shipped.ts` (without `NOTICE_GATE`), and `data/session-data-store.ts` (with `INSTANT_NAMES`).
- **`tests/configuration-source.ts`:** gains `expired` (every instant `expireAt` received, in order),
  `notices.named` (a `noticeNamed` count), and drops `noticeGate`.
- **New `tests/clock.ts`:** `clock()`, moved verbatim from `tests/session-data-store.test.ts`.
- **New `tests/hidden-edges.ts`:** `within(ms, module, fn, arg)`, the worker-thread guard that rejects
  after `ms`, and `resolveHidden(format)`.

### Docs and records

The docs pass writes them: `docs/notices.md` (`seconds` to `$timed`), `$timed` in `docs/formats.md`,
definitions in `docs/configuration.md`, `AGENTS.md` step 6 (`shownUntil`), and in `ARCHITECTURE.md` the
Startup, Data feed and Store paragraphs, the timed visual, the file map's `shipped.ts` line, the
Configuration paragraph's visible time and `seconds`, and the Instrument paragraph's D20 sentence and
`shownUntil`. ADRs: the two D17 names.

## Decisions

D-numbering is the whole change's. As the split plan's §4 has it, **D1, D2, D4–D7, D9, D15, D16 and
D19 are part 1's design's**, and this part cites them: the set is passed in, its home is
`components/variables/`, the contract's shapes, what a provider's default format may name, one bar
variable, the clamp's home, Jefferson's payload and the registry's one lookup, the channel and the
retired members, one home per twice-stated rule, and no cache or second path.

### D3. The variable's shape, and the reading it hands out (this part's half)

Part 1 defines every member but one. This part adds `changedAt?`:

| Member | What it is | Why it is there |
|---|---|---|
| `changedAt?: (readings) => number \| undefined` | The instant the datum's value last changed | `$timed` counts from it. Every Jefferson variable carries one, from the reading D11 point 1 names. A provider's carries none (S10), so the format language refuses timing one (D13) |

`InternalVariable` therefore becomes

```ts
type InternalVariable = DistributiveOmit<ContractVariable<Readings>, "foreground"> & {
  foreground?: (value: string, theme: Theme) => ThemeColor | undefined;
  changedAt?: (readings: Readings) => number | undefined;
};
```

One exception beyond part 1's: a variable the format names **only** inside `$timed(...)` does not blank
the instrument when it is unknown (D11's "timed segment" paragraph). That is a rule about the format,
not a new member.

### D8. Options follow the parsed formats (this part's half)

Part 1 defines the term "an instrument's formats", the inspector, and the key policy. This part adds
two things to the same function:

- The inspector's name list holds every `$name`, every `$bar(name)` argument **and every
  `$timed(name, seconds)` argument**, so `$timed(notice, 10)` names the composed `$notice` and the
  `notice` instrument's default still renders its kinds' texts.
- Every definition the read builds offers `OFFERED_OPTIONS` directly, and a provided declaration may
  name `formats`, `thresholds` and `fill` in `options` as part 1 states.

The parse still runs before the key check, and D20's predicate leaves this function with D20.

### D10. The notice gate is computed by the read, from parsed formats (M3)

`configuration.ts` computes, over the formats of every placed instrument the read binds (the term D8
defines, shipped, custom or provided), whether any of them can name `$notice` — that is, whether D8's
list, for any placed instrument, holds `notice` — and hands that one answer to
`data/session-data-feed.ts`.

The read takes D8's list from the binding. `BoundInstrument` carries `names`: every name the
instrument's formats write across every state, which `instrumentBindings` already takes from the
inspector beside `namespaces`. `normalizeDocument`'s `bind` reads it before it wraps an instrument in
`containProvided`, because the wrap hands back a plain `Instrument`. The read's answer is true when any
instrument the rows bind at the read holds `notice` in its `names`, the default row's included.
`normalizeRow` binds only the entries inside the ceiling, and it binds the fallback for a held, refused
or unknown entry. So a held instrument counts only when the join binds it, and an instrument no row
places never counts. How `normalizeDocument` keeps the answer is private.

`session-data-feed.ts` subscribes to the notice events while that answer is true; nothing keys on an
instrument's name, and with no such format the extension subscribes to nothing, scans no entries and takes no visible time from the root. The gate reaches only the notice subscriptions
and the entry scan: the store's pending repaint is D11's and never reads this answer, so a format naming
no `$notice` still repaints when its own timed piece's time runs out. A held instrument, and a provided
one that has not registered, is not bound at the read, so it opens the path only through the hook below,
when it binds.

**Two late binds, and the hook that answers them.** A placed instrument can bind after the read in two
ways: a held instrument, when its namespace registers (D12), and a provided one, when its own name
registers. Both run in `configuration.ts`'s watch callbacks, and after binding an instrument whose name
has a holder in `reading.holders` and whose bound `names` holds `notice`, the callback calls
`noticeNamed()`, a member `ConfigurationSource` gains. A name only the `instruments` block configures
binds with no holder (`configuration.ts:794-795`), and so does a definition no row places, so neither
opens the notice path. `startup.ts` supplies `noticeNamed` late-bound to the live feed's `openNotice`,
as it supplies `repaint` and `expireAt`; the read and `feedSessionData` run in one synchronous
`session_start` handler, so no watch fires between them and no call can be
dropped. `openNotice()` subscribes `message_end`, `session_compact` and `session_tree` once, does
nothing when they are already subscribed or after the release, and its subscriptions join the feed's one
release. The read's own answer opens them at creation the same way.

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
     unknown value included. Every instant starts at the store's creation, so a pushed value seeded at
     creation is stamped then, the same unknown-to-known change a notice's arrival is. A pulled reading's
     copy starts unknown. The first sample that reads a known value stamps that sample's `sampledAt`, and
     a later sample stamps only a change. A footer's first sample is `createFooter`'s construction, so a
     pulled value present at startup is stamped when the footer installs.
   - **How `Readings` carries them.** `Readings` carries them as
     `readonly instants: Readonly<Record<InstantName, number>>`, where `InstantName` is
     `provider | model | thinkingLevel | cwd | home | branch | sessionName | statuses | contextTokens |
     contextWindow | contextPercent | inputTokens | outputTokens | cacheReadTokens | cacheWriteTokens |
     cost | notice`; every key holds a number in every sample, because every instant starts at
     creation. A disposed store's sample carries every instant as 0, beside its `sampledAt`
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
     instants are milliseconds (`startup.ts:149`; `session-data-store.ts:137`).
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
     as it supplies `repaint` (`startup.ts:29-36`), because the read runs before the store is created;
     `configuration.ts` hands it to both `instrumentBindings` calls. The store keeps the earliest
     instant collected since the last commit.
   - **Commit.** `footer-setup.ts`'s `render` calls the store's `rendered()` after `footer.render(width)`
     returns — the one place a footer render begins and ends (`footer-setup.ts:30`). `installFooter`
     takes `rendered` beside `sample`, and `startup.ts` passes the store's. `rendered()` cancels the one
     pending callback, arms one for the earliest collected instant (none when nothing was collected),
     and empties the collection. A fired callback keeps `armExpiry`'s rule
     (`session-data-store.ts:118-131`): early, it re-arms for the time left; otherwise it requests one
     repaint. `rendered()` runs only after `footer.render(width)` returns, never in a `finally`: if a
     render throws, the previous callback stays armed, so a showing piece keeps its repaint, and the
     instants that render collected cost at most one early repaint at the next commit.
   - **Not at `sample()`.** `turnEnded` and `createFooter`'s construction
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
under ADR 0020 when its text is unknown, `$bar(x)`'s variable included (M2); a composed variable's
text is known, so a bar naming one draws an empty track, as part 1's “A bar of a composed variable”
states. While it shows, the segment hands out the variable's text, or the form its chain names, under
that chain, coloured as “The colour a format names is the strongest colour” orders it. It reads that
text through the one closure `resolveFormat` already answers every name with — the one that returns the
text the binding pre-resolved before the variable's own text, `arrivedText` in part 1's code — so a
composed variable's kind text reaches `$timed(notice, 10)` exactly as it reaches a variable segment and
`$bar(notice)`. `format.ts` reads a `|name` after `)` exactly as after the variable it names (form,
then Jefferson's names, then a theme colour; ADR 0021). The binding tells the resolution which leading
segment is the label it prepended (`bindState`'s label and gap), so the label stays out of the two
rules below.

- **(a) Edge whitespace.** Whitespace a hidden piece leaves at the start or end of the format's content
  does not render, as a written format's outer whitespace does not (ADR 0006). That whitespace is the
  format's own text, inside a boundary literal too: a literal of whitespace alone at the edge goes whole,
  the literal that ends where only hidden timed pieces and whitespace follow it loses its trailing
  whitespace, and the literal that starts where only those precede it loses its leading whitespace. So
  `⚠ $timed(notice, 10)` leaves `⚠`. A variable's own text is never trimmed. Whitespace a hidden piece
  leaves between two pieces that render stays as written.
- **(b) Only hidden pieces.** When the format's content holds a timed piece, and every piece of it that
  is not whitespace is a timed piece that hid this render, the resolution returns `""`. The label and
  its gap go too: `$timed(notice, 10)` alone renders `""`, with no label, before any notice, after a
  session is replaced, and past its instant alike. Any other format keeps its label whatever its pieces
  render, because the binding decides the gap from the segments (`bindState`'s label and gap). So a
  known empty variable, or a bar drawn at no width, leaves the label as today: `path` at working
  directory `/` renders `Path: ` (measured). A format written empty keeps its label.
- **Today's wrap goes.** The whole-text `timed()` wrap (`instrument-binding.ts:464-468`) is removed.
- **The tests.** The `notice` default renders `""`, not `Notice: `, at its tenth second, and `llm` with
  the label `LLM:` and the format `$model $timed(notice, 8)` renders exactly `LLM: claude-opus-4` past
  the instant. Two more: `notice`'s default renders `""` before any notice arrives, and `llm`, with the
  label `LLM:` and the format `$model $timed(notice, 8)`, renders exactly `LLM: claude-opus-4` before
  any notice arrives. A third: `path` at working directory `/` renders `Path: `, its label and gap, as
  today.

*Alternatives.* A timer per piece multiplies what the store holds for a behaviour nobody asked for.
Re-deriving the instant in the instrument is what `notice.ts`'s `shownUntil` did, and it is why only the
`notice` instrument hid anything (CB-04).

*The store-side timer.* The read could hand the store the seconds its placed formats write for each
variable, and the store could arm one timer at the earliest change plus seconds whenever it stamps one.
Refused on four counts: the data home would take configuration-derived numbers, which the
`session-data-store` delta forbids; the store would have to map a variable's name to the reading its
instant comes from, a vocabulary the source-home rule keeps out of `data/`; every late bind (D10, D12)
would have to re-hand the store its seconds; and it would arm repaints for pieces no state in force
draws. Collect-and-commit needs none of these, because the render already knows which pieces show.

### D12. The provider lifecycle (this part's addition)

Part 1 defines the rule, the trigger, the pending name, the join and the startup warning. This part adds
one sentence and one call: **`$timed` over an extension's variable never reaches this path**, because the
format language refuses it at the read (D13); and the join's bind calls `noticeNamed` (D10) when the
instrument it binds is placed and its D8 list holds `notice`.

A held custom instrument follows the same join, because D14's definitions are bound by the same read.

### D13. Faults (this part's rows)

Part 1's table stands, and its `notice-outside` row goes with D20. Its `second-composed` row gains one
channel: a provider's default format that names two composed variables, whether `$notice` beside one of
its own or two of its own, is refused when the registration is vetted, after `foreign-namespace`, with
`"<instrument>"'s default format names two composed variables: <second>`. The row's “refused first, by
D20” clause goes. This part adds five:

| Fault | Scope | Kind | Sentence | Channel | Dedupe |
|---|---|---|---|---|---|
| A custom definition refused for a fault that depends on a provider | the instrument's full name | the fault's own kind | the sentence above, naming the instrument | ledger, plus `reading.refused` | once per session, by scope and kind |
| A definition that writes no `format` | the instrument | `no-format` | `instrument "<name>" writes no format, and Jefferson ships no instrument by that name` | document | once per session, by scope and kind |
| A `$timed` shape the language cannot read, seconds outside 1–60 included, or a `$timed` in a kind's text | the instrument | the parser's sentence | as the format-language table below writes it | document, or that instrument alone for a provided one | once per session, by scope and kind |
| A timed piece over a name in an extension's namespace | the instrument | the parser's sentence | `format times an extension's variable, which carries no change to count from: "<written>"` | document, or that instrument alone for a provided one | once per session, by scope and kind |
| A render of a definition refused for a provider's fault | the instrument's full name | the fault's own kind | as above | ledger | once per session, by scope and kind |

The format-language rows this part adds, each prefixed with the instrument's own prefix:

| Fault | What the parser writes, after the instrument's prefix |
|---|---|
| Any timed piece that is not `$timed(name, seconds)`, seconds outside the range included | `format writes a timed piece it cannot read: "<written>"; a timed piece is written $timed(name, seconds), with seconds a whole number from 1 to 60, written with no leading zero` |
| A timed piece over a name in an extension's namespace, whether or not that extension has registered | `format times an extension's variable, which carries no change to count from: "<written>"` |
| A visual in a kind's text | `formats.<kind> puts a visual in a plain format: "<call>"` |

`<written>` and `<call>` quote from `$` to the first `)`, or to the format's end when none follows, as
part 1's bar refusal quotes them.

**A chain after `$timed(...)` is no refusal** (D11). A refused definition joins `reading.refused` under
its full name so its rows render `blank` with no unknown-name warning.

### D14. A custom instrument's placement and resolution (O9; M21)

A document's `instruments` key with no dot and no shipped instrument's name defines an instrument, and
that key's value must write a `format`.

> A value that is not an object, and a `format` that is present and is not a string, are judged before
> D13's `no-format`. They are refused by the guards `settingsFor` applies to one of Jefferson's own
> instruments, with those guards' sentences, which keep their one home there. Only an object with no
> `format` member takes `no-format`.

Its full name is `jefferson.custom.<name>`; a row may place either spelling; both spellings in the
block reject the document, as two spellings of one instrument do today. It has no default label, and it
takes `OFFERED_OPTIONS`, so a definition may write `thresholds`, `fill` and `formats` exactly when its
parsed formats support them (D8).

`configuration.ts` builds the read's definitions **before** anything resolves, and both the row's key and
the block consult them before `source.resolve`, so no known name is reported as unknown. They never enter
the registry: `registration.ts`'s `clearProvided` keeps every `jefferson.` name, so a definition that
entered it would outlive its document in the next read (T11). A row holding one carries the full name,
which is what makes two spellings one instrument and one configuration.

### D17. The ADRs this part needs (O11's remainder; M35)

Two new ADRs, one decision per file. Part 1 writes three and amends two; these two follow.

| New ADR (numbered from `docs/adr/`'s next free number in the docs pass) | The decision | What it supersedes |
|---|---|---|
| A document defines the instruments its rows place | A bare block key that is no shipped instrument's name defines one, `jefferson.custom.<name>`, no default label, resolved from the read and gone with it. It carries M35's collision note: a name a document defines today may ship later, and the shipped name wins | ADR 0019's clause about a name in Jefferson's namespace |
| A visual names the variable it shows, and the format carries its seconds | `$timed(name, seconds)`; the piece hides alone, whether its time ran out or its variable is unknown, and takes the chain its variable takes; no visible time on a declaration | ADR 0013's `shownUntil`-on-the-declaration decision |

D20 gets no ADR: it lasts one release and does not outlive this part (`AGENTS.md`, “Where decisions
live”).

### D18. The notice's kinds move with the set (this part's half)

Part 1 puts the kinds, their values, their default texts and the `warning` foreground in
`components/variables/notice.ts`, and keeps the `notice` instrument's default `$notice`. This part makes
the default `$timed(notice, 10)`, and any instrument naming `$notice` words its own kinds. A user's
`formats` on any instrument still layers over the defaults key by key, as a threshold's own `formats`
already does (PR #26 DEC-5).

### D20 retired

Part 1's D20 — `$notice` shown only by the `notice` instrument — is **retired here**. `$timed` lets any
instrument show the notice and hide only that piece, which was the whole reason for the refusal. Delete
the predicate and its two call sites: `settingsFor`'s branch in `configuration.ts`, and the vet's check
in `registration-listener.ts`, which D13's `second-composed` channel replaces. Delete D13's
`notice-outside` row. Retire part 1's eight cases as task 3.3 lists them, and D5's exception goes with
the vet check that carried it. Remove the requirement from `statusline`, migrating nothing.

### D21. The variables command (Joel's 2026-11-30 "one table per namespace")

`/jefferson` prints plain text from one pure function, `variablesReport` in
`extensions/jefferson/variables-report.ts` — a new file at the extension root, and no new grouping
directory — so `tests/variables-report.test.ts` asserts the whole text and `startup.ts` keeps only the
retained sample and the one `notify`. The function takes that live sample and the sets in the order
they print, which is the registry's one new read: `variableSets()` answers every set it holds in
registration order, Jefferson's own first because its payload is the first registration (D9). A Shows
column's text is the variable's text, composed through `format.ts`'s `composeSelected` when the
variable is composed, and empty when it is unknown; a set holding no variable prints no table, and the
wording the owner approved (owner-rulings.md, 2026-11-30) prints only before the first extension's.
The one-line row report retires with the argument that chose it: an argument changes nothing, and a
session whose store is released, or that never installed one, answers that no footer is installed: a
released store's sample reads no instant, whether the host disposed the footer for another's or the
session shut down.

## Risks / Trade-offs

| Concrete case | Mitigation |
|---|---|
| Joel's own file keeps `"seconds": 8`, so `notice` is refused for an option it no longer declares (T1, part 2's half) | The Migration Plan's step keeps a copy of the file first and rewrites it at his live check; the rename table's row and `docs/notices.md` carry the replacement spelling. |
| An instrument other than `notice` shows the notice and never receives one, because the feed's gate is keyed to the instrument's name (T8) | The gate is computed from the parsed formats, and a late bind opens the feed's subscriptions through `noticeNamed` (D10), and the test places `llm` alone with no `notice` row. |
| A custom definition that entered the registry outlives its document and answers the next read (T11) | Definitions live in the read, rows carry the full name, and the scenario “A definition does not outlive its document” is the test. |
| Two places try to decide when a piece hides — the store and the visual — and they disagree by a sample | The store holds the instant and no longer hides anything; `timed.ts` is the one place that compares, and the binding forwards the instants the resolution returns, so it never compares (D11); the store's test asserts it still holds an expired notice. |
| A render that places no showing piece leaves a stale pending repaint and the footer repaints once too often | Every footer render commits what it collected, and a render that collected nothing cancels the pending repaint (D11). |
| A name a user defines today ships as a Jefferson instrument later, so their definition starts configuring the shipped one and its default label appears (T15) | Accepted in the model ADR's note and the migration notes; no scenario can test a future name (M35). |
| A format that names a bare `$notice` shows the notice until a newer one replaces it, because only a timed piece has a time | Accepted: Joel's 2026-11-30 answer supersedes M3's “No instrument shows a notice past its time”, and the docs pass says so beside the rename table. |
| Text written outside a timed piece stays when the piece hides, and shows before any notice arrives | Accepted: only that piece hides (Joel's 2026-11-30 #2), so `⚠ $timed(notice, 10)` renders `Notice: ⚠` whenever no notice shows. The rename table's row gives the spelling that keeps today's footer. |
| Rebase drift: a block written over part 1's text silently reverts anything part 1's merge changes | The Migration Plan's re-diff gate, run against part 1's archived text. |

## Migration Plan

### The order, with the gate

1. `shared-variables` passes Joel's live check, merges, gets its docs pass and archives.
2. This branch rebases onto that `main`. Line pointers are this branch's at the commit readiness
   reviewed, where part 1 is built. If part 1's merge changes a file a pointer cites, the rebase
   re-derives those pointers before the build. The symbol or the test title in the same sentence is the
   anchor wherever a task deletes, migrates or keeps something.
3. **The re-diff gate.** The five blocks that rest on part 1's text — statusline's “A variable is
   shared, and any instrument may name it”, “The notice instrument” and “Only a variable the format
   names can blank an instrument”, and `extension-source-layout`'s two — are diffed against part 1's
   archived spec text, and every other MODIFIED block against the living text. Each block keeps every
   scenario title of its base, and its requirement text stays within OpenSpec's 500-character limit.
4. Verify: `pnpm typecheck`, `pnpm test`, and `openspec validate custom-instruments --strict`, which
   must print no “Archive would refuse this delta” line.
5. Joel's live check, on the real footer. **His step:** copy `~/.pi/agent/pi-jefferson.json` aside, then
   set `notice`'s `"seconds": 8` to `"format": "$timed(notice, 8)"`, and build `llm` as the card's
   format. Nothing is done until he has watched it work.
6. Merge, docs pass, archive.

### The clean break, as a table a reader can apply

Part 1's table stands. This part adds three rows:

| Retired | Now | Where a reader meets it |
|---|---|---|
| `"seconds": 8` on `notice` | the format `$timed(notice, 8)`, keeping any chain written after `$notice` (`$notice|accent` becomes `$timed(notice, 8)|accent`); the shipped default is `$timed(notice, 10)` | the `notice` instrument's settings |
| a `notice` format naming `$notice` and relying on the ten-second default | `$timed(notice, 10)` in its place | the `notice` instrument's settings |
| a `notice` format with literal text beside `$notice`, such as `⚠ $notice` | the format `$timed(notice, 10)`. Text written before `$notice` moves into the label (`"label": "Notice: ⚠"`); text written after it moves into each kind's text through `formats` | the `notice` instrument's settings |

### Accepted, not fixed

M35's collision is recorded in the model ADR. A bare `$notice` showing until a newer notice replaces it,
and text written outside a timed piece staying and showing before any notice arrives, are both accepted
for the reason D11 gives: only that piece hides, and only a timed piece has a time.

### Rollback

The revert set is the Jefferson commit before this change plus the copy of
`~/.pi/agent/pi-jefferson.json` kept in step 5. Nothing this change writes persists: the instants and
the definitions are per session and per read, so the revert needs no data migration.

### Version skew

Nothing this part changes reaches a provider's registration: part 1 moved the contract once, and this
part adds no member to it. A provider written to part 1's contract runs unchanged against this Jefferson
and against part 1's.

The one registration-time change is the vet's `second-composed` refusal in D20's place. A provider
default format naming two composed variables, which part 1 accepted and rendered blank with no warning,
is refused.

### Only after the merge, and only the docs pass

The records “Docs and records” lists, and the two ADRs D17 names. Documents never block this feature.

## Open Questions

Nothing here changes the specs, the approach or the breakdown.

- **The next free ADR number,** after part 1's three: the docs pass finds it in `docs/adr/`.
- **`$timed` on a provider's variable.** A provider variable carries no last-change instant, so
  `$timed(taiknr.saved, 5)` is refused today (D13). Whether a provider may supply one is the 2026-11-16
  follow-up, left open on purpose (`michael-orientation.md` S10), and giving a provider's variable an
  instant is what lifts the refusal. This design neither builds it nor closes it: the internal shape has
  the member, the published one does not, and no provider opt-in exists for it.
