# Design

## Context

The branch `session-report-variables` sits off `main` at `87ca0b3` (0.21.0), where `pnpm typecheck` is
clean and `pnpm test` passes 1011 of 1011 (`michael-orientation.md`, baseline). What the change is for
is in `proposal.md`; this section records only what shapes the approach.

**The numbers are pi's, and pi computes them from raw session entries.** pi's `/session` report reads
`sessionManager.getEntries()` — the whole file, every branch, header excluded — and derives every
figure in this change from it (`research-chidi.md` Q1, Q2, Q3). Neither `getSessionStats` nor
`computeCacheWaste` is exported, and neither is on the extension API, so an extension gets the same
inputs pi has and must reproduce the rules (`research-chidi.md` Q5). `cache-stats.js` is
byte-identical in pi 1.4.0 (the pin) and 1.7.0 (the version Joel runs), and the report's body and
`getSessionStats` are identical between them (`research-chidi.md` headline, Q6).

**Two pieces this change needs already exist in Jefferson, and neither sits where this change can reach
it.** The store
already walks the same entries once, caches the result under `(sessionId, leafId)` and holds the usage
totals and the latest response's usage (`research-eleanor.md` Q1). The notice already holds a faithful
copy of pi's miss rule, gated to the turns pi's transcript flags (`research-eleanor.md` Q2;
`michael-orientation.md` T1, T2). Three things about them matter here:

- The rule's copy lives in the notice's path and carries the pi 1.4.0 `shortcut:` pin; the session
  figure is not a notice, so it needs the rule wherever a read can reach it, not only where the notice
  is awake.
- The notice is dormant unless a placed instrument's formats can name `$notice`, and the only
  cache-read price lookup in the extension is a per-message lambda built when the notice opens
  (`michael-orientation.md` T3). The session figures need a rate per counted miss, whatever is placed.
- The notice's `message_end` path walks the entries fresh, while the store's cache refreshes only when
  the store samples — in a render, and at a turn boundary (`data/session-data-store.ts:219-221`,
  `:344-349`; `michael-council-rulings.md`, the notice's read-path ruling). "What the store last read"
  is therefore a meaning the store must keep.

**Binding decisions.** `owner-rulings.md` R1–R4 fix the figures, the three exclusions and the eleven
names, and `$inputTokens` keeps its meaning. `michael-council-rulings.md` settles nineteen disputes;
`michael-ruling-variable-table.md` settles where a variable's name and number live in the specs. Every
decision below either carries one of those forward or fills a question the proposal left to this
document (`proposal.md`, "Left to the design").

**What the change must not move** (`michael-orientation.md` §2): the session totals and their sources,
`$inputTokens`' meaning, the turn variables and ADR 0031, the notice's behaviour, the pi pin, the
provider contract and its export, taiknr, and `number-format.ts`'s pinned ICU strings. `shipped.ts`
gains two datum groups and no instrument, and no default changes (`owner-rulings.md` R3).

## Goals / Non-Goals

**Goals:**

1. Eleven names in the shared set, each reading a figure pi's report reads, by pi's rule, from the one
   entry scan (D2) the token totals use. No second accounting path.
2. One copy of pi's cache-miss rule, in one home, with the pin, reached by both the notice and the
   session figures.
3. One cache-read rate reader, replacing the per-message lambda.
4. No new host subscription, and no change to what the notice shows or when it shows it.
5. The existing suite green when the rule moves, with no edited assertion: no assertion's expected
   value, comparison or observed behaviour changes. A call reshaped to D3's signature that passes the
   same rate, a test's name, and an assertion's message reworded to stay true are not assertion edits.

**Non-Goals:**

- A variable for the session file, the session id or cache warming (`owner-rulings.md` R2).
- pi's per-model cost breakdown: a list, not one value, and R1 never named it (`michael-orientation.md`
  §1).
- Any change to `/jefferson`'s layout or code: it lists the new names as it lists every variable, and
  the overlay is a later change (`michael-orientation.md` S12; conductor scope).
- A new instrument, a changed default, or a provider-contract change (`owner-rulings.md` R3;
  `michael-orientation.md` §2).
- A store datum for `$promptTokens`, `$uncachedTokens` or `$cachedPercent`: they are arithmetic over
  totals the store already holds (`michael-orientation.md` S3).
- Re-pricing the re-billed dollars at each render, and any repaint promise for an append no event
  announces (declined in `michael-council-rulings.md`, rulings 5 and 6).
- A second, narrower walk that finds only the previous request (declined in ruling 3).

## Module & File Placement

Two grouping rules carry the placement: the living layout spec's "Imports between the homes run one
way" (`data/` imports no source file outside itself) and the delta's "A grouping directory this change
adds has a stated rule" (`components/variables/` holds the variable model, one datum group's names per
file, never an instrument, and the text formatters the datum groups share). No new directory, entry,
load root or injection seam appears: the cache-read rate reader joins the readers the store already
takes (`michael-council-rulings.md`, ruling 4; layout spec, "Separation uses plain imports").

### New files

| Path | Single responsibility | Local imports |
|---|---|---|
| `extensions/jefferson/data/cache-stats.ts` | pi's cache-miss rule: the one walk that yields the previous request and the miss totals, the noise floor, the resets at a compaction and a branch summary, the cache-warm predecessor, the price, the usage-less guard, the `CacheReadRate` type; exports `computeCacheWaste` and `detectCacheMiss` (D2); and a pi 1.4.0 `shortcut:` line of its own for the miss rule | host types only |
| `extensions/jefferson/components/variables/messages.ts` | the five message-count names, one datum group, reading `Readings.messageCounts` | its own directory, the types of `data/` |
| `extensions/jefferson/components/variables/rebilling.ts` | the three re-billed names, one datum group, reading `Readings.cacheRebilling`; its dollars through the shared text | its own directory, the types of `data/` |
| `extensions/jefferson/components/variables/number-text.ts` | the text a number writes where more than one datum group shows it: the dollars text and the one-decimal-and-`%` text | no file of this package |

Why these cannot live in an existing file:

- **The rule.** `data/notice.ts` would then hold two reasons to change, the rule and the notice's
  presentation, and the store would depend on the notice home to read a session figure. The store is
  worse still: the notice must call the rule on entries as they stand at `message_end`
  (`michael-council-rulings.md`, ruling 3), so the rule needs a home neither of them owns.
- **The counts and the re-billing.** No existing datum group holds either concept. `$totalMessages`
  is not a token, and the re-billed figures are one concept — pi's single Cache Re-billed line, one
  store datum — so grouping them by unit would group by data type, which the workspace `AGENTS.md`
  forbids (`michael-council-rulings.md`, ruling 13).
- **The shared texts.** `$cost` writes the dollars text inline today and `$contextPercent` writes the
  one-decimal-and-`%` text inline today; the re-billed dollars and `$cachedPercent` would make each a
  second copy (`michael-orientation.md` T13). Housed in `cost.ts` and `context.ts`, each datum group
  would own a rule the other group changes. Folding them into `compact-count.ts` would put two other
  texts behind a file named for the compact count.

### Modified files

| Path | Change |
|---|---|
| `extensions/jefferson/data/notice.ts` | keeps the stop-reason skip, the display gate, the TTL measured from one request to the next, the variants, the text and the one notice slot; imports `detectCacheMiss`; keeps its six exports, so its export-pin row and `tests/notice.test.ts`'s import line do not change; loses the miss rule's copy; keeps its `shortcut:` line, reworded to name what it still copies; `missNotice` and `messageNotice` take a `CacheReadRate` in place of a number |
| `extensions/jefferson/data/session-data-store.ts` | `Readings` gains required `messageCounts` and `cacheRebilling`; the session walk counts messages; the cached derivation calls `computeCacheWaste` and holds its result as `cacheRebilling`; takes the cache-read rate reader at creation and drops it in `dispose()`; the turn-end comparison covers every datum the scan yields; eight `INSTANT_NAMES` entries; `messageEnded(message)` loses its rate parameter; a `shortcut:` line naming the pi functions its walk copies (`getSessionStats`, `addUsageToTotals`) and pi 1.4.0 |
| `extensions/jefferson/data/session-data-feed.ts` | builds the cache-read rate reader, the `/ 1_000_000` division and nothing else done in it; hands it to `createSessionDataStore`, which uses it on the notice path in place of `openNotice`'s per-message lambda; its `message_end` handler passes the message alone |
| `extensions/jefferson/components/variables/tokens.ts` | gains `$promptTokens`, `$uncachedTokens` and `$cachedPercent`, computed from `totals` as `$totalTokens` is; the percentage's text through `number-text.ts` |
| `extensions/jefferson/components/variables/cost.ts` | unchanged behaviour; its dollars text moves to the shared file and is called from here |
| `extensions/jefferson/components/variables/context.ts` | unchanged behaviour; a known percentage's text moves to the shared file, and its `?` for a null estimate stays here |
| `extensions/jefferson/shipped.ts` | composes the two new datum groups; the comment that counts the names and datum files loses the count rather than gaining a new one (`michael-orientation.md` T9) |
| `extensions/jefferson/components/variables/compact-count.ts` | the header's "two datum groups share" becomes uncounted wording |

### Test files this change touches

Each of these is a consequence of one of the shape changes above, and the tasks take them from
`michael-ruling-variable-table.md`'s "Edits outside the delta", `michael-orientation.md` T9 and T10
(the hand-built `Readings`), and `michael-council-rulings.md` ruling 16(g) (the `createSessionDataStore`
sites, by file and line), rather than from a count here.

- `tests/session-data-store.test.ts` — the key-order assertion, the new datums' identity assertions,
  the usage-less guard beside the existing `doesNotThrow` case, and three call sites of
  `createSessionDataStore`, each passing a reader, `() => 0` unless a case hands in its own. Each
  `messageEnded` call drops its rate argument. A constant reader cannot prove "A past miss's own
  price", so that scenario's test gives the store a reader that answers a different rate per model.
  Three strings go false: the test name at `:521` becomes "a disposed store reads every datum unknown
  without calling throwing readers", the message at `:324` becomes "one read of the host's entries
  serves both samples", and the test name at `:149` becomes "the seeded datums, every instant and the
  render's instant, in order, and no notice".
  A notice-path case owns the notice's half of "An assistant message carrying no usage". A usage-less
  assistant entry sits before the ended message in the entries the notice's walk reads at
  `message_end`. `messageEnded` does not throw, and the notice measures against the request before
  that entry. The ended message gets no test of its own: the host's type requires its usage (pi-ai
  1.4.0 `dist/types.d.ts:381`), and it passes through the same guard by construction.
- `tests/session-data-feed.test.ts` — one new case owns session-data-store's scenario "A model the
  registry does not know". The unknown-model fallback and the division live only in the feed's reader
  (D3), and every store-level test hands the store a reader of its own. The feed's own fake context
  reaches that branch with a real input: a registry that knows no model, and a persisted assistant
  entry whose miss read no cache. The case's fixture and expected figures belong to its task.
- `tests/footer-setup.test.ts`, `tests/instrument.test.ts`, `tests/row-renderer.test.ts` — one
  `createSessionDataStore` call site each, each passing `cacheReadRate: () => 0`;
  `tests/instrument.test.ts` also holds the `unknown` literal at `:48` that a new required member
  breaks.
- `tests/configuration.test.ts` — each expected instant taken by name from the `instants` object it
  builds, and completeness from the shared set's own keys.
- `tests/registration.test.ts` — the `names` and `numbered` lists gain the eleven, all eleven in
  `numbered`.
- `tests/variables-report.test.ts` — the new rows of the `/jefferson` table.
- Every file that builds a `Readings` by hand, by name in `michael-orientation.md` T10.
- `tests/notice.test.ts` — each `missNotice` and `messageNotice` call passes a constant reader of the
  rate it passes today (`() => 0`, and `() => 0.000002` in the cache-read fallback test at `:113-121`);
  beyond that argument only an import path may change, and no expected value (Goal 5).
- `tests/jefferson.test.ts` — the subscription-list test that proves the counts take none.

One more test consequence follows from the layout spec and not from a shape change: its export-surface
requirement pins the exported keys of every shipped source file, so the pin gains
`data/cache-stats.ts` with the keys `computeCacheWaste` and `detectCacheMiss`, `messages.ts`,
`rebilling.ts` and `number-text.ts`. None of the four exports a
way to supply or replace an instrument's content, which is what that requirement's scenario asks a new
file to state.

### The layout delta gains a second block

Because `number-text.ts` is a second shared text formatter, "The source tree has the ruled homes"
would no longer describe the tree: it names `components/variables/`'s members as `variable.ts`, one
file per datum group, and `compact-count.ts`. That requirement gains a MODIFIED block whose body is
today's with "`compact-count.ts`" replaced by "shared formatters" — 498 characters against today's
499, so it is neither over the limit nor longer than the living text. This is the conditional half of
`michael-council-rulings.md`'s layout ruling, now settled by the decision to add the file.

The layout spec's four requirements for a change that moves or separates files — "A layout change
preserves behavior and the configuration surface", "The existing tests are the proof of unchanged
behavior", "The import graph is shown acyclic" and "The change carries the proof of unchanged
behavior" — are a restructure's proofs: their sources are Joel's "a restructure only" and "No behavior
changes" rulings (`openspec/specs/extension-source-layout/spec.md:169`, `:426`). This change adds
behaviour, as `shared-variables` did when it separated the variables into `components/variables/`, so
its proof is Goal 5, the suite and each scenario's test. "A layout change leaves the published surface
unchanged" holds regardless: the entry, `pi.extensions` and `files` do not change. The edges inside
`data/` run one way — the store imports `notice.ts` and `cache-stats.ts`, `notice.ts` imports
`cache-stats.ts`, and `cache-stats.ts` imports host types only — so the separation closes no loop.

## Decisions

### D1. pi's rule gets its own home under `data/`, and the notice keeps its gates

`extensions/jefferson/data/cache-stats.ts` holds the rule and the walk that applies it. The rule is
stated once, in session-data-store "A cache miss is the miss pi's own rule names": what counts as a
miss, the previous request, the resets, the noise floor, the price, and the worked example "A partly
cached turn". The session figures it sums are stated in "The store holds the session's cache
re-billing", and the notice's gate, with the scenarios for the cache-warm predecessor and the resets,
in "A cache-miss notice is the miss pi's own notice names". `data/notice.ts` keeps the stop-reason
skip of an aborted or errored response, the display gate, the TTL, the variants, the text and the
slot. Every file that copies a pi rule carries its own
`shortcut:` line naming what it copies and the pi version it was checked against, so one search finds
every copy at a pin bump: `data/cache-stats.ts` for the miss rule; `data/notice.ts` for the TTL (pi
`cache-stats.js:5`), the stop-reason skip, the display gate, the cost suffix, the variants, the
usage notice, the dropped-thinking delta and the footer token text it keeps; and
`data/session-data-store.ts` for its walk's copy of `getSessionStats` and `addUsageToTotals`. The limit such a line records — drift in the
user's global pi between pin bumps — is a property of each copy (`michael-orientation.md` T1, §2;
`AGENTS.md`).

*Alternatives.* Leaving the rule in `data/notice.ts` and importing it from the store: the store then
depends on the notice home and the notice file holds two reasons to change (Zoom Out standard §2).
Keeping a second copy for the store: the two-copies trap T1 exists to prevent, and the two copies
would drift at the next pin bump.

### D2. One walk yields the previous request and the miss totals; the store's session walk stays its own

"The entry scan", the specs' term, is this one cached derivation: each `(sessionId, leafId)` gets a
single `readEntries()`, and both walks take that one array — the store's session walk and the rule's
walk.

`data/cache-stats.ts` exports pi's own two functions, under pi's names, so a pin bump compares them
name for name:

- `computeCacheWaste(entries, cacheReadRate)` returns `CacheWaste` `{ missedTokens, missedCost,
  missCount }`, every miss the rule counts, summed (pi `cache-stats.js:94-96`).
- `detectCacheMiss(entries, message, cacheReadRate)` returns `CacheMiss` `{ missedTokens, missedCost,
  idleMs, modelChanged }` or nothing, for a message the entries do not yet hold (pi `:109-111`),
  because `message_end` reaches extensions before the host persists the message (pi 1.4.0
  `agent-session.js:752`, `:755-767`).

Both run one walk, pi's `scan`, which stays private to the file together with pi's per-message
detection, so the previous request never leaves the file. The file's runtime exports are those two
functions; `CacheReadRate`, `CacheWaste` and `CacheMiss` are types. The store calls
`computeCacheWaste` inside the cached derivation and holds its result as `cacheRebilling` (`missedCost`
→ `cost`, `missedTokens` → `tokens`, `missCount` → `misses`; D4).

The usage-less guard lives in the walk's two private steps that read a message's usage, pi's
`asPreviousRequest` and `detectMiss`. Both exports pass every message through them, the ended message
included, so one guard covers both halves of `michael-council-rulings.md` ruling 2.

`data/session-data-store.ts` keeps its own walk for the usage totals, the latest response's usage and
the message counts, and calls `computeCacheWaste` once inside the same cached derivation; the counting
rule is session-data-store "The store holds the session's message counts" and its scenarios. The
notice calls `detectCacheMiss` on entries as they stand at `message_end`, and that call takes a read
of its own (D6; `michael-council-rulings.md`, rulings 1 and 3). The store's two walks run under the
one derivation keyed on `(sessionId, leafId)`, so a render still derives them at most once (living
"Expensive derivations are bounded and invalidated by name").

One read per derivation, not two, is what the existing tests state: they count calls to
`readEntries()`, not walks (`tests/session-data-store.test.ts:324`, `:337`, `:345-353`, `:366`,
`:377-382`), and Goal 5 keeps their assertions, so a second read inside one derivation is the failure
they catch.

*Alternatives.* One combined walk that yields everything: it would put Jefferson's usage totals and
message counts in the rule's file, giving that file a second responsibility, and it would depart from
pi's own split, where `getSessionStats` and `computeCacheWaste` each walk the entries
(`research-chidi.md` Q1, Q3). A second narrower walk that finds only the previous request: refused in
ruling 3, because it copies the resets and the cache-warm predecessor into a second traversal.

### D3. One cache-read rate reader, built by the feed and dropped at disposal

The reader is `(provider, model) → rate per token`, built as
`ctx.modelRegistry.find(provider, model)?.cost.cacheRead ?? 0` divided by 1,000,000, with that division
done in the reader and nowhere else. The feed builds it, hands it to `createSessionDataStore` beside
`readEntries`, and uses the same one on the notice path; today's per-message lambda inside `openNotice`
goes. The store consults it only where pi's rule does, and `dispose()` drops it beside the other
readers (`michael-council-rulings.md`, ruling 4).

**The reader's contract.** `data/cache-stats.ts` exports
`type CacheReadRate = (provider: string, model: string) => number`: the dollars one cache-read token
costs on that provider's model, and 0 for a model the host does not know, as pi's own rule reads it
(its observable is session-data-store's scenario "A model the registry does not know"). It is named
for pi's `cost.cacheRead`, read per token. Every function that prices a miss takes a `CacheReadRate`,
never a number: `computeCacheWaste`, `detectCacheMiss`, `missNotice(entries, message, cacheReadRate)`
and `messageNotice(message, entries, branch, cacheReadRate)`. `createSessionDataStore` takes it as the
required option `cacheReadRate`, beside `readEntries`, and `dispose()` drops it.
`SessionDataStore.messageEnded(message)` loses its rate parameter: the store hands its held reader to
`messageNotice`, and after disposal it returns before reading anything, as it does today. The feed
builds the one reader inside its `createSessionDataStore` call, and its `message_end` handler becomes
`store.messageEnded(event.message)`.

*Alternatives.* Keeping the lambda in `openNotice`: the store's walk needs a rate per counted miss
whatever is placed, and the notice is dormant unless a format can name `$notice`
(`michael-orientation.md` T3). A `try/catch` that swallows a throw: the only throw is a stale context,
which disposal already prevents, and a silent fallback would hide a real fault (ruling 4, CB-4's
observable declined with it).

### D4. Two required reading members and eight instants, grouped by concept

`Readings` gains `messageCounts` (`total`, `user`, `assistant`, `toolCalls`, `toolResults`) and
`cacheRebilling` (`cost`, `tokens`, `misses`), both required, as `totals` and `latestResponseUsage`
are, so the type check forces every hand-built `Readings` to name them.

`INSTANT_NAMES` gains eight entries, placed as D9 places their groups: the five count instants
immediately before `inputTokens`, the three re-billing instants immediately after `cost`, each
named for the one variable that reads it, as every instant of a grouped reading's field is named
today (`components/variables/tokens.ts`, `context.ts`, `cost.ts`): `totalMessages`, `userMessages`,
`assistantMessages`, `toolCalls`, `toolResults`, `rebilledCost`, `rebilledTokens` and `cacheMisses`.
The order is not observable: the configuration test takes instants by name (ruling 11).
Each is stamped per figure, so that a miss priced at $0 moves the tokens and the miss instants and
leaves the dollars' (living "One number of a reading changes"; `michael-council-rulings.md`, ruling
11).

The fields back the names. `messageCounts.total`, `.user`, `.assistant`, `.toolCalls` and
`.toolResults` back `$totalMessages`, `$userMessages`, `$assistantMessages`, `$toolCalls` and
`$toolResults`; `cacheRebilling.cost`, `.tokens` and `.misses` back `$rebilledCost`,
`$rebilledTokens` and `$cacheMisses`. `$promptTokens`, `$uncachedTokens` and `$cachedPercent` read
`totals` by the formulas of statusline "The report's Input, Uncached and cached figures are
variables", count from the instants its scenario "A derived figure's instant" names, and add no
instant of their own.

Each name's one home is the statusline requirement that gives it its number: "The message counts are
variables", "The report's Input, Uncached and cached figures are variables" and "The cache re-billing
is variables" (`michael-ruling-variable-table.md`). The design keeps no list of the eleven.

*Alternatives.* Folding the counts into `UsageTotals`: they are not usage, and the workspace rule
groups fields by the domain concept they describe. Eight flat members instead of two groups: that
groups by data type. A store datum for the three derived token figures: refused, since they are
arithmetic over `totals` and a stored ratio would need invalidation of its own (S3; ruling 10).

### D5. The turn-end comparison covers every datum the scan yields

The repaint requirement's mechanism lives here, not in the spec: the comparison the store makes when
the host reports a turn boundary takes the whole scan result by value, so a datum added later cannot
be left out, and it takes only datums. The previous request never leaves `data/cache-stats.ts` (D2),
so it cannot enter the compared value, and a collection is compared by value, never by reference
(`michael-council-rulings.md`, ruling 7; `michael-orientation.md` T4).

The store holds the scan's datums as one value, apart from the `(sessionId, leafId)` key they were
read under. The turn-end comparison is `node:util`'s `isDeepStrictEqual` over that value before the
sample and after it. It names no datum, so a datum the scan gains is compared with no edit here, and
the key is never part of the compared value. `isDeepStrictEqual` is the standard library's; nothing
under `extensions/` imports it today. `data/`'s rule forbids only source files outside it (layout
spec, "Host packages are the host's to supply, and imports run one way"), and a Node built-in is not
one.

The host fires the extension `turn_end` on its failure path too: pi-agent-core's `handleRunFailure`
emits it after the failed message's `message_end` (`dist/agent.js:368-383`, 1.4.0 and 1.7.0), and
pi-coding-agent appends that message and dispatches the boundary to extensions (`agent-session.js`
1.4.0 `:767`, `:914-917`; 1.7.0 `:818-826`, `:977-980`). So "A turn boundary after a second failed
prompt" is reached by the host's own event.

*Alternatives.* Extending today's field-by-field comparison with the eight new figures: it works until
the next datum, and T4 is what that cost last time.

### D6. The notice reads the entries at `message_end`, through the shared walk

The notice never reads the store's cached result. The cached result keeps one meaning: what the last
sample read, which is the meaning the turn-end comparison and "what the store last read" rely on
(`michael-council-rulings.md`, ruling 3).

*Alternatives.* Reading the cache: it can be stale at `message_end`. Refreshing it behind a fresh key
check: the cached result would then hold entries no sample read, so "what the store last read", which
the turn-end comparison measures against, would stop meaning the last sample
(`michael-council-rulings.md`, ruling 3).

### D7. The texts get one home each, and the shared rules share one file

`number-text.ts` holds the dollars text and the one-decimal-and-`%` text. `cost.ts` and
`rebilling.ts` call the first; `context.ts` and `tokens.ts` call the second. `context.ts` keeps its
`?` for a null estimate and `tokens.ts` keeps its unknown for a zero prompt total, because neither is
the shared rule (`michael-council-rulings.md`, ruling 14; `michael-orientation.md` T13).

*Alternatives.* Two formatter files: both rules are the same responsibility, the text a number writes,
which is what `compact-count.ts` already is for the compact count. Leaving each text where it is
written today: two copies of each, and a datum group owning another group's rule.

### D8. The remaining texts follow the settled rulings rather than a choice here

Each new variable's text, its number and its formula are stated once, in the statusline requirement
that gives it: "The message counts are variables"; "The report's Input, Uncached and cached figures
are variables", which holds the three formulas and the percentage's unknown while the prompt total is
0; and "The cache re-billing is variables". This design points there and restates none of it.

`$inputTokens`' meaning stays in the living "The tokens instrument", and the scenario "pi's Input
beside Jefferson's input count" sets the two apart. The rulings that settled the texts are
`michael-council-rulings.md`, rulings 8, 9 and 12. The field-level mapping onto `totals` is in D4.

### D9. The order of the names in the shared set

The report's order is `shipped.ts`'s composition order. The names a datum group gains, and every name
of a new group, take the order pi's report reads those figures, and the names a group already holds
keep theirs:

- the five counts in `messages.ts` in pi's Messages order (pi 1.7.0
  `interactive-mode.js:5822-5825`);
- in `tokens.ts`, after every name the group already holds, so its existing rows keep their places,
  `$promptTokens`, `$cachedPercent`, `$uncachedTokens`, as pi reads Input, Cached with its
  percentage, and Uncached (`:5833-5838`);
- the three re-billed names in `rebilling.ts` in pi's Cache Re-billed order (`:5860-5866`).

`/jefferson` gains its lines from the shared set in that order, and its test pins the rows
(`michael-council-rulings.md`, ruling 16(e); NM-R14's rule that the report's layout does not change).

`shipped.ts` composes the `messages` group immediately before `tokens` and the `rebilling` group
immediately after `cost`, so `/jefferson` reads the counts, the token figures, the cost and the
re-billing in the order pi's report reads its Messages, Tokens and Cost sections.

*Alternatives.* Alphabetical order, or the placement the configuration test's hard-coded positions
would prefer: the first has no reason, and the second shapes production code to fit a test, which
ruling 11 declined.

### D10. No new host subscription, and no promise the store cannot keep

The new figures come from the scan a render already runs and from the turn-boundary comparison, so the
feed subscribes to nothing new. A `!command` or a user message is seen at the next render and gets no
guaranteed repaint (`michael-council-rulings.md`, ruling 6; `michael-orientation.md` T6). The scenario
"No subscription for the counts" is proven with a real document, as the existing subscription-list
tests are (`michael-council-rulings.md`, ruling 15).

### D11. One ADR, for the retired rule

The reason the spec now gives each variable's own requirement its name and its number outlives this
change: a single list over a growing set cannot fit openspec's 500-character limit on requirement text
(`michael-ruling-variable-table.md`). It is a decision about structure, so it gets an ADR in the docs
pass, in `docs/adr/`, numbered at that pass — the highest number this change's sources cite is 0031.
Its reason is the one the ruling gives; the design adds no mechanism to it.

No second ADR. The usage-less guard departs from pi deliberately, but it is a behaviour stated once in
the store's spec and in `proposal.md`, with no alternative left viable. An ADR records a decision about
structure, patterns or a dependency, and this is none of the three; an ADR there would restate the
scenario.

## Risks / Trade-offs

- **A malformed assistant message takes the footer down.** The rule moves into the walk every render
  runs, and pi's own copy reads `message.usage.input` with no guard; a session file holding a usage-less
  assistant message would throw inside the footer for every user (`michael-council-rulings.md`,
  ruling 2; `research-chidi.md` Q3). → The one copy guards it: no miss counted, the previous request
  left as it was, the message still counted; the scenario "An assistant message carrying no usage"
  pins it, and a test sits beside `tests/session-data-store.test.ts:255`; the notice's walk at
  `message_end` takes the same guard, and the notice-path case in the same file proves it.
- **The figures lose every miss the notice hides.** Building the re-billing from `missNotice` gives a
  count that skips the display gate and every aborted response, so `$cacheMisses` would read low and
  contradict its own scenario (`michael-orientation.md` T2; CB-3). → The rule lives in its own
  requirement with its own function and its own scenarios, "A miss the notice never showed" and "A
  miss on an aborted response".
- **Two copies of the rule drift.** A second traversal for the session figure would duplicate the
  resets and the cache-warm predecessor (`michael-orientation.md` T1). → One file, one walk, and the
  notice's characterization tests in `tests/notice.test.ts` run with their assertions unchanged
  across the move (Goal 5).
- **The re-billed dollars look stale beside a changed price.** A past miss that read no cache is
  priced from the registry, and the registry can change with nothing appended. → The dollars are as
  current as the scan's leaf and catch up at the next append; the spec's "A price that changes with no
  append" states the limit, and no invalidation or subscription is added (`michael-council-rulings.md`,
  ruling 5).
- **A repaint on every turn boundary.** Comparing a non-datum, or a collection by reference, would make
  the store repaint when nothing a user sees moved. → D5 keeps only datums in the compared value and
  compares collections by value.
- **The scan's cost grows.** The walk now counts content blocks and prices cache-less misses with a
  synchronous registry lookup. → The verdict measured it as arithmetic plus one synchronous array
  `find` per counted miss whose message read no cache, on each scan (D3; `research-chidi.md` Q3, steps
  2 and 5). That is every turn on a model that reads no cache once the session has reported cache
  activity, until a compaction or a branch summary resets it, and none in a session that never
  reported any. pi runs the same full scan on every `message_end`, and the entry scan's two walks, over
  one read of the entries, run at most once per render and only when the key has moved (council's cost
  verdict; `research-chidi.md` Q5; `michael-council-rulings.md`, ruling 3).
- **`$cacheMisses` surprises a user who counts notices.** It can exceed the notices shown, because
  pi's report and pi's transcript already differ that way (`research-chidi.md` Q4). → The requirement
  says so, and `$timed(rebilledCost, 10)` is the format-side answer for a user who wants it only when
  it moves (`michael-orientation.md` S9).
- **A required reading member breaks a fixture.** Every file `michael-orientation.md` T10 names
  builds a `Readings` by hand. → Required members make `pnpm typecheck` name every one of them, and
  the tasks list the sites by file.
- **The layout listing goes false.** The living requirement names `compact-count.ts` as
  `components/variables/`'s only shared formatter. → The second MODIFIED block described under "The
  layout delta gains a second block" keeps the body at 498 characters and names "shared formatters".

## Migration Plan

**Deployment.** One version ships the store, the rule's new home, the rate reader and the eleven names
together; there is no partial state, because the extension's files, its registrations and the store's
shape are one release. The order inside the change is `tasks.md`'s groups. They keep the notice's
characterization green while the rule moves, and put the registration test's two lists red before the
variables are wired (`michael-council-rulings.md`, ruling 19).

**No data migration.** Every new figure is derived from the session file at each scan, and nothing is
persisted: the figures live only in the cached derivation (`research-eleanor.md` Q1, Q5;
`michael-council-rulings.md`, ruling 18). An existing session file needs nothing done to it, and a
suspended or resumed session re-seeds from its entries as it does today.

**Rollback.** A user rolls back by installing an earlier Jefferson; nothing on disk is migrated, so
nothing is undone. The repository rolls back through a revert pull request. Merging it publishes a
release, as every push to `main` does (`.github/workflows/release.yml:3-5`), so it carries
`release:minor`, as #27 did when it made earlier names refused. Nothing persists, so no session is
left half-migrated, and the pi pin, the provider contract and every default are untouched, so no
dependency or manifest rollback follows. The one user-visible consequence of running the older version
with a configuration written for the newer: a document naming any of the eleven is refused as unknown
and the default row renders, with the warning naming the instrument and the name — the living "A
retired name" behaviour (`michael-council-rulings.md`, ruling 18). The revert removes the docs pass's
pages and D11's ADR with the rest, because the living specs it restores carry the number table that ADR
retires.

**Operating it.** The triage route is the footer read beside `/session`, and `/jefferson` for the names
and their current text. No log is added: every read stays synchronous and total (living "A read is
synchronous and total"), and nothing this change adds fails at runtime. The one failure it can produce
is drift between the copied rules and the user's pi, which emits nothing. It is caught at a pin bump,
by re-checking each file D1 names, all of which a search for `shortcut:` finds.

### The order, on the change's branch before the merge

Every push to `main` publishes to npm (`.github/workflows/release.yml:3-5`, `:100`), so every step
below runs on the change's branch, in this order. The order follows `turn-token-variables`'
Migration Plan (`openspec/changes/archive/2026-12-01-turn-token-variables/design.md`).

1. **The docs pass.** Its content is unchanged: `docs/instruments.md` gains the eleven names and words
   `$inputTokens` and `$promptTokens` apart; `docs/instruments.md`, `docs/extension-authors.md` and
   `docs/formats.md:24`, `:35` lose their live counts rather than gaining new ones; `AGENTS.md:44`
   ("`data/notice.ts` copies pi's rule") names the three files that copy pi and carry the pin; the ADR
   from D11 is written; ADR 0023:20 and ADR 0024:35 lose their counts ("Nine of the seventeen", "Nine
   of the shared names") rather than gaining new ones, the same remedy as the docs;
   `ARCHITECTURE.md` is corrected wherever it names the notice as the holder of pi's rule or lists the
   store's datums; and the pre-existing stale sentences (`README.md:11`, `docs/configuration.md:330`,
   on the orientation's record) are corrected while the pass is there. It runs after Michael's
   implementation gate and before Validate (`~/.pi/agent/skills/conductor-janet/references/implementation.md`,
   step 6).
2. **Joel's live check,** after Michael's Validate approval and before the archive, on the branch
   (`~/.pi/agent/skills/conductor-janet/references/review.md`, step 3). `tasks.md` carries it as one
   task marked his, never ticked by the coder, which points here for its setup and observations.
   - **Setup.** Check out the branch in `~/Projects/pi-jefferson`. His pi loads Jefferson from there
     (`~/.pi/agent/settings.json:32`), so nothing waits for an install. Make a directory with
     `mktemp -d` and write a `.pi/pi-jefferson.json` in it whose instruments' formats together name
     all eleven variables. One of its rows also places the shipped `notice` instrument, and one of its
     formats names `$contextTokens`. Beside it, write `.pi/settings.json` holding
     `{ "notices": { "cacheMisses": true } }`. pi 1.7.0 draws no
     transcript cache-miss line by default (`dist/core/settings-defaults.js:55`;
     `dist/modes/interactive/interactive-mode.js:3581`), and a trusted project's settings deep-merge
     over the global ones (`dist/core/settings-manager.js:124`, `:220`), so the line shows for this run
     alone and `~/.pi/agent/settings.json` is not edited. Put `|group` on `$promptTokens`,
     `$uncachedTokens` and `$rebilledTokens` so they read as pi's report writes them. Start `pi -a` in
     that directory: `-a` trusts project-local
     files for the run (pi 1.7.0 `dist/cli/args.js:266`, `:377`), and a trusted project's document
     replaces the agent's (`extensions/jefferson/configuration.ts:972-984`), so
     `~/.pi/agent/pi-jefferson.json` is neither read nor edited (Joel's 2026-11-06 ruling,
     `openspec/changes/archive/2026-11-06-default-thinking-instrument/owner-rulings.md`). Start on a
     model of a provider that reports cache reads and writes, as the session behind Joel's screenshot
     did (`plan-context.md`); a provider that reports none never counts a miss (`research-chidi.md`
     Q3, step 2). Send prompts, at least one of which calls a tool, until `$contextTokens` reads above
     20k, for instance by having the model read files. Then switch to another model of the same
     provider with `/model` and send one prompt, repeating the switch and a prompt until pi's
     transcript draws its "Cache miss after model switch" line (pi 1.7.0
     `interactive-mode.js:3595`). A model whose cache holds none of the prompt misses min(previous
     prompt, its prompt) tokens (`research-chidi.md` Q3, step 3), so with both prompts above 20,000
     the miss clears the display gate of 20,000 tokens or $0.10 (`:3589`) whatever the price, and
     `/session` shows its Cache Re-billed line. A turn on a model whose cache holds none of the
     prompt reads no cache, which pi's rule counts as a total miss and prices through that model's
     registry cache-read rate, the path D3's reader serves (`research-chidi.md` Q3, steps 2 and 5).
     Once that line has drawn, switch with `/model` to a model of the same provider the session has
     not used yet, send one prompt, and press Esc once its reply starts streaming. That model's cache
     holds none of the prompt, which is above 20,000 tokens. pi records the prompt's usage when the
     reply starts and keeps it when the reply is aborted (pi-ai 1.7.0
     `dist/api/anthropic-messages.js:601-606`, `:810`), and pi persists the aborted message (pi 1.7.0
     `dist/core/agent-session.js:818-830`). So pi's rule counts its miss, which it does whatever the
     stop reason (`research-chidi.md` Q3), while pi's transcript draws no notice for an aborted reply
     (`dist/modes/interactive/interactive-mode.js:3054-3073`).
   - **What Joel watches.** (a) Each figure matches its line in `/session`'s Messages, Tokens and Cost
     sections. The Cache Re-billed line is non-zero, and `$rebilledCost`, `$rebilledTokens` and
     `$cacheMisses` read its dollars, tokens and misses: pi writes the dollars to three decimals and
     the tokens grouped (pi 1.7.0 `interactive-mode.js:5860-5866`), as `$rebilledCost` and
     `$rebilledTokens|group` write them. The aborted reply is in both: the message counts include it,
     as `/session`'s do, and `/session`'s Cache Re-billed misses rose by one for it, as
     `$cacheMisses` did. Where pi hides a line, the footer reads the zeros that "A figure pi's report
     would hide" and "A session with no miss" state. Read the footer and `/session` back to back,
     because a cache-warm entry can land between the two (turn-token-variables design,
     observation 2). (b) `/jefferson` lists the eleven in D9's order. The scenario "Before the first
     response" says why the instrument is blank until then. (c) At each model-switch turn, within the
     ten seconds the notice shows, the footer shows Jefferson's cache-miss notice in its model-switch
     kind, with the token count pi's transcript line shows, exactly when pi draws that line. For the
     aborted reply, neither pi's transcript nor Jefferson's footer shows a notice, although its miss
     clears the display gate.
3. **The archive,** on the branch, before the merge (`~/.pi/agent/skills/conductor-janet/references/review.md`,
   step 4). `openspec` merges the three deltas into the living specs and moves the change into the
   archive.
4. **The label.** The conductor, who opens the pull request
   (`~/.pi/agent/skills/conductor-janet/references/review.md`, step 2), gives it `release:minor` before
   it merges. The release workflow takes the bump from the pull request's labels and releases an
   unlabelled one as a patch (`.github/workflows/release.yml`, step "Work out the bump", `:45-48`).
   Eleven new variables are a feature, as each of pull requests #21 to #31 was labelled `release:minor`.
5. **The merge.**

The live check gates the archive and the merge, and nothing else; no post-merge hand-off remains. This
revises the method sentence of `michael-council-rulings.md` ruling 19(d), whose substance stands: the
scratch agent directory it named is replaced by the trusted-project run above, for the reason at the
turn-token design's `:357-365`.

## Open Questions

None.
