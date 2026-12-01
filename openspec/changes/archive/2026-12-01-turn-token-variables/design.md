# Design

## Context

Motivation lives in `proposal.md`. What shapes the approach:

**What the store holds today.** Five session totals, summed by one walk over the host's persisted
session records: assistant messages, tool-result usage, the `usage` records pi writes for a cache
warm, compactions and branch summaries (`research-chidi.md` §3; `research-eleanor.md`, "Store, usage
selection, and turn-boundary key"). `$totalTokens` is the four-count sum, never a provider's
`totalTokens`, because providers fill that field differently (`research-chidi.md` §2;
`michael-orientation.md` T8).

**How the store stays current.** It samples per render and caches the scan's result under
`(sessionId, leafId)`, which every append moves; a turn boundary is a repaint trigger and never the
scan's key (`session-data-store` "Expensive derivations are bounded and invalidated by name";
`research-eleanor.md`). Every reading except the notice is a required field that may be `undefined`
(`michael-council-rulings.md` M14).

**How the set is shaped.** Jefferson's variables are one shared set whose declaration order is set
order; `components/variables/` holds one datum group per file, and `shipped.ts` assembles the set
(`michael-orientation.md` S7, T11; ADR 0023). `/jefferson` enumerates the set in that order with two
columns (`number-modifiers` NM-R14). One requirement in `statusline` is the one home of which names
carry a number (`michael-council-rulings.md` M12).

**What a turn is.** pi's turn: one assistant response and the tool calls it makes. `turn_end` fires
after the response and its tool results are persisted, and pi's failure path synthesises an assistant
message whose usage is all zeros (`research-chidi.md` §1, §2; `owner-rulings.md` R2, R3).

**Constraints on the approach.**

- No provider or contract change, and no taiknr change (`owner-rulings.md` R3, R5).
- No new host subscription and no `turn_start` subscription (`michael-orientation.md` S5, from the
  2026-11-03 "don't invent what we don't have to").
- No turn cost, no new instrument, and no change to the tokens instrument's default
  (`owner-rulings.md` R1; `michael-orientation.md` T7).
- Anything a user or extension author reads says "row" and "instrument" (ADR 0015).
- The validator warns when a requirement's text passes 500 characters, and `--strict` fails on that
  warning (`michael-council-rulings.md` M12, measured). Every requirement body this change writes was
  measured in a temporary copy.

## Goals / Non-Goals

**Goals:**

- The store holds the latest response's usage as a datum with the same freshness, scan-once and
  disposal guarantees as the session totals: one walk, one cached result, one drop.
- The turn-boundary repaint comparison covers that datum, so unknown to a value and a value to zeros
  each request a repaint.
- Five shared variables hand out those counts, with the text, number and instants the session totals
  have, and `/jefferson` lists them in set order.
- Each fact keeps one home: the datum's meaning in `session-data-store`, the five names and the sum
  in `statusline`.

**Non-Goals:**

- A turn cost, a turn figure split by model or by tool, or a new instrument (`owner-rulings.md` R1,
  R5; `michael-orientation.md` T7).
- Any provider, contract, taiknr or `data/notice.ts` change (`owner-rulings.md` R3).
- A new host subscription, a `turn_start` subscription, a second scan or a second cache
  (`michael-orientation.md` S5, T9).
- A new datum-group file for the five names (`michael-orientation.md` T11).
- An alias for an earlier name, or a new configuration key (`proposal.md`).
- A per-turn figure in pi's own footer or `/session`: this change reads what the host persists and
  adds no host behavior.

## Module & File Placement

The store sits at the host edge: it is the only file that reads pi's persisted session records, and
it hands the rest of Jefferson a `Readings` value. Everything under `components/` is pure over that
value and never reads the host. The new datum crosses the same seam the session totals cross, so it
enters at the host edge and is consumed by a variable declaration; no other layer learns about it.

| Path | Change | Single responsibility | Why here |
|---|---|---|---|
| `extensions/jefferson/data/session-data-store.ts` | Modify | Holds the latest response's usage beside the session totals: the `ResponseUsage` type, the `Readings` field, four names in `INSTANT_NAMES` (D7), the scan's second result, the change comparison and the turn-boundary repaint decision | The only file that reads pi's persisted session records. The datum is derived from the same records by the same walk, so a second file would need a second walk and a second cache (`michael-orientation.md` T9; 2026-11-03) |
| `extensions/jefferson/components/variables/tokens.ts` | Modify | Declares the five turn names after `totalTokens` (D7), and corrects the file's header | It is the token datum group: one group per file. A new group would make `compact-count.ts`'s header and `extension-source-layout`'s "the count formatter two of them share" false (`michael-orientation.md` T11) |
| `extensions/jefferson/components/variables/cost.ts` | Modify, comment only | Cites the number table by its new title | Its comment cites the retired title (`michael-council-rulings.md` M15) |
| `extensions/jefferson/shipped.ts` | Modify, comment only | Registration payload; its count of names reads twenty-two | The count is prose in the payload, not a second list (`michael-council-rulings.md` M15) |
| `extensions/jefferson/data/session-data-feed.ts` | Unchanged | Host subscriptions | Takes no new subscription and no new input: the reading comes from the scan (`michael-orientation.md` S5) |
| `extensions/jefferson/variables-report.ts` | Unchanged | Prints each variable's current text | It iterates the set, so the five lines appear without an edit (`michael-orientation.md` S4; `michael-council-rulings.md` M13) |
| `extensions/jefferson/components/variables/compact-count.ts` | Unchanged | The count formatter two datum groups share | The five names join an existing group, so its header stays true |
| `extensions/jefferson/instrument-contract.ts`, `extensions/jefferson/data/notice.ts` | Unchanged | The published contract; the notice path and its pi pin | A provider's names are namespaced, so five bare names collide with nothing, and the notice path stays dormant (`michael-orientation.md` §2) |
| `tests/session-data-store.test.ts` | Modify | Proves the datum's scenarios, the ordered key list (`:147-155`) and the disposed-store title (`:369`) | The store's own test file |
| `tests/instrument.test.ts` | Modify | Renders the turn variables and their sum through the real binding beside the session totals, adds the test that proves "The datums the variables use" over a `Readings` behind a Proxy, and adds the new key to the `unknown` literal (`:43-57`) | It already imports `SHIPPED`, `Readings` and `INSTANT_NAMES` (`michael-council-rulings.md` M19); its `render` helper (`:93-100`) renders a declaration through the real binding, as the session totals' own cases at `:338` and `:345` do |
| `tests/configuration.test.ts` | Modify | The named count and its list (`:2235-2275`), and the two index-keyed instants the insertion shifts | It pins the set's names and the instants by index |
| `tests/registration.test.ts` | Modify | The pinned list of the set's names (`:3046-3051`) and the list of names that carry a number (`:3055-3058`), each gaining the five turn names, and the two messages that count them (`:3053`, `:3062`) | They pin the set's names by hand, which no typecheck catches, and state counts this change falsifies (`michael-council-rulings.md` M15) |
| `tests/variables-report.test.ts` | Modify | The pinned `/jefferson` text and its count (`:34-54`) | The report's code is unchanged; only its expected text moves |
| `tests/format.test.ts` | Modify | Proves the turn variables' scenarios whose format needs a label, a locale or a `$timed` piece, and its full `Readings` literals gain the required field | Its `rendered` helper (`:60-75`) is the one that takes a `label` and a `locale`, and the living label, `$timed` and number-modifier proofs are here (`:867-960`, `:1115-1195`), so the turn variables' proofs sit beside them |
| `tests/row-renderer.test.ts`, `tests/fixtures/machine-locale.ts`, `tests/hidden-edges.ts` | Modify where `pnpm typecheck` reports it | Full `Readings` literals gain the required field | The list is whatever `pnpm typecheck` names once the field is required; it is never copied by hand (`michael-council-rulings.md` M14, `michael-orientation.md` T10) |

No source file appears. The datum needs the walk that exists, and the five names belong to a group
that exists; a new file in either place would be a second home for a fact this change keeps in one.

The docs pass works through this checklist, which is that list's one home, and writes the
replacement wording after the implementation is approved. Each line becomes false in this change:

- `ARCHITECTURE.md:39`: its list of what the store holds lacks the latest response's usage, and
  "`turn_end` compares the five totals" now compares the totals and the latest response's usage.
- `docs/instruments.md:32` ("Jefferson provides seventeen"), `:34-52` (the shared-variables table,
  which lacks the five rows), `:54` ("Nine carry a number … the other eight") and `:56` ("the
  seventeen above first").
- `docs/formats.md:24` ("the seventeen names") and `:35` ("Seventeen variables … Nine of them also
  carry a number").
- `docs/extension-authors.md:212` ("Nine of Jefferson's own variables carry a number").
- The new ADR of D10.

These lines are left alone: `docs/instruments.md:58`, `docs/formats.md:39`, `README.md:11` and
`docs/configuration.md:295` count renames, and ADR 0023:20 and ADR 0024:35 are dated records.

The search that produced this list is `rg -n "seventeen|Seventeen|Nine|nine|five totals|usage
totals" ARCHITECTURE.md README.md docs/*.md`. It does not find the table at
`docs/instruments.md:34-52`, and the docs pass re-runs it, because the line numbers are `main`'s at
0.19.0.

## Decisions

### D1. The datum is the latest response's usage, held until a later response replaces it

The store holds the four counts of the assistant message last in append order across the whole
session, on any branch, until a later response replaces them. Before a session's first response it is
unknown; after `/new` it is unknown again, because the store is built per session start; after
`/resume`, `/fork` and `/reload` it is re-seeded from the persisted messages.

*Why not "the current turn":* between a turn's start and its response there is no final usage, and
one prompt runs many turns, so a figure that reset at `turn_start` would blank or flicker mid-prompt
(`michael-orientation.md` T2; `research-chidi.md` §4). *Why not the current branch's last response:*
`/tree` moves the leaf without running a turn, and the session totals already walk every branch, so
branch-scoping would make the two disagree on a move (`michael-orientation.md` T6). *Why the last in
append order rather than the last on the branch:* the append order is what the totals' own walk
gives, and `getEntries()` is file order across branches (`michael-orientation.md` T6; pi 1.4.0
`dist/core/session-manager.js:1107-1109`, where `getEntries()` filters the entries `_appendEntry`
pushes at `:815-816`).

The wording is fixed too: the artifacts say "latest response", never "current turn"
(`michael-orientation.md` T2).

### D2. The reading comes from the existing scan: one walk, one cached result

The scan that produces the session totals also produces this datum. Its result gains a second value,
held in the same `(sessionId, leafId)`-keyed cache as the totals and dropped with them on disposal
and on a session replacement. `turn_end` remains a repaint trigger only.

*Alternatives weighed.* A second scan over the same records: two walks per render, and the two could
disagree if they ever filtered differently. A second cache: a second key to invalidate and a second
drop to forget. Reading the `turn_end` or `message_end` payload: `message_end` is subscribed only
while a placed format names `$notice`, and pi skips extension `turn_end` when it cannot resolve the
persisted message id, so a pushed figure would go stale for good on that path
(`research-chidi.md` §1; `michael-council-rulings.md` M5). A new subscription: forbidden by the
constraint above, and unnecessary since every append moves the leaf the scan is keyed on.

### D3. The datum is a required `Readings` field named `latestResponseUsage`, typed `ResponseUsage | undefined`

`ResponseUsage` is a new type in `extensions/jefferson/data/session-data-store.ts`, beside
`UsageTotals`: four required numbers, `input`, `output`, `cacheRead`, `cacheWrite`. `Readings` gains
`latestResponseUsage: ResponseUsage | undefined`, a required field, the way every reading except the
notice is required and may be `undefined` (`michael-council-rulings.md` M14).

*Why not `UsageTotals`:* it carries `cost`, which would have no reader, and a field with no reader is
invented data (`michael-orientation.md` T7). *Why the name `ResponseUsage` rather than a counts-only
name:* pi's own `Usage` includes cost, so a later turn cost is a field added to this type rather than
a rename of it, and the change keeps room for that figure without building it
(`michael-orientation.md` §2). *Why required rather than optional:* the ordered key list and the
`unreadable()` guard are built from the keys the type and the `unknown` literal name, so an optional
field would escape both (`michael-council-rulings.md` M14, CB-4).

### D4. `$turnTotalTokens` is the four-count sum, never a provider's total

The five variables hand out `input`, `output`, `cacheRead`, `cacheWrite` and their sum, exactly as
the session totals do.

*Why:* providers disagree about `usage.totalTokens` — Google and OpenAI Responses pass their own
number, Bedrock's excludes cache counts — so reading it would make the turn total disagree with the
sum of the four figures beside it on the same row (`research-chidi.md` §2;
`michael-orientation.md` T8).

### D5. Unknown, zeros and missing usage are three different answers

No assistant message, or a latest one carrying no usage, reads unknown. A response whose usage is all
zeros, as pi's failure path writes, reads four zeros and replaces the previous response's counts. A
read never falls back to an earlier response and never throws.

*Why:* "Unknown is a distinguished value" forbids a zero or a stale value standing in for unknown,
and "A read is synchronous and total" forbids a throw; together they leave unknown as the only
permitted answer (`michael-council-rulings.md` M6). *Why a zeros response is not filtered by stop
reason:* an aborted or errored response is a turn (`michael-orientation.md` S3), and a stop-reason
filter would keep the previous response's counts, failing the added scenario "A turn that reports
zeros". *Partial or non-finite counts get no rule:* no writer produces them, and the session total on
the same message has the same exposure, so guarding one and not the other would make them disagree
(`michael-council-rulings.md` M6).

### D6. The turn-boundary comparison reads the cached result captured before the sample, and compares both datums

The turn-boundary path captures the cached scan result itself before it samples, and requests a
repaint when a cached result existed and either the totals differ or the latest response differs by
value. Unknown counts as a value, compared the way the context usage is compared. The repaint asks
only whether the reading as a whole differs; stamping the four instants is D8's, count by count.

*Alternatives weighed.* Reading a field through the cache holder (`scanCache?.field`): it yields
undefined both for "never sampled" and for a held unknown, so the comparison cannot tell them apart
and a new session's first failed response loses its repaint (`michael-council-rulings.md` M4, CB-6).
Comparing only the totals: an all-zero response leaves them unchanged, so the figure would move with
no repaint (`michael-orientation.md` T3). Comparing object identity: the sample replaces the cached
result rather than mutating it, so identity never matches after a sample (`michael-council-rulings.md`
M4).

### D7. The five names are declared in `components/variables/tokens.ts` after `totalTokens`, and the four instants after `cacheWriteTokens`

Declaration order is set order, so `/jefferson` lists the five between `$totalTokens` and `$cost`,
which keeps the proposal's `/jefferson` claim true and the number table's rows in the same order
(`michael-council-rulings.md` M13). The public names are `statusline`'s "Five turn versions of the
token totals"; this table adds only what the design owns.

| Variable key, in declaration order after `totalTokens` | Text and number read from `latestResponseUsage` | Instant, in `INSTANT_NAMES` order after `cacheWriteTokens` |
|---|---|---|
| `turnInputTokens` | `input` | `turnInputTokens` |
| `turnOutputTokens` | `output` | `turnOutputTokens` |
| `turnCacheReadTokens` | `cacheRead` | `turnCacheReadTokens` |
| `turnCacheWriteTokens` | `cacheWrite` | `turnCacheWriteTokens` |
| `turnTotalTokens` | the four added (D4) | none; its changed-at is D8's |

The table is the one home of each variable's count, its instant and the order both lists take.

*Alternatives weighed.* Listing the five after `$cost` as the delta first did: it makes "set order" an
unstated choice and puts the table out of order (`michael-council-rulings.md` M13, RDY-7). A new
datum-group file: it would falsify `compact-count.ts`'s header and the layout requirement that names
"the count formatter two of them share" (`michael-orientation.md` T11). Appending the instants at the
end of the list, after `notice`: it shifts no expectation in `tests/configuration.test.ts`, which
derives each instant from its index (`:2238`), but it breaks the one part of `INSTANT_NAMES` that
follows the set's order, from `contextTokens` to `cost` (`session-data-store.ts:23-27`;
`shipped.ts:35-46`), which still follows it with the four after `cacheWriteTokens`. Keeping it costs
the two shifted expectations Risks names (`michael-council-rulings.md` M13).

### D8. Text, number and changed-at follow the session totals exactly

Each turn variable's text is `compactCount` of its count, and its number is the raw integer
(`number-modifiers` NM-R1). `$turnTotalTokens`'s changed-at is the latest change among the four counts
it adds, as `$totalTokens`'s is today. Each of the four turn instants is stamped at the first sample
whose count differs from the store's previous copy of that count, exactly as `sample()` stamps the
session totals' four instants (`session-data-store.ts:198-205`) and the context usage's three
(`:188-197`). A count that does not change keeps its instant. Unknown differs from every value and
equals only unknown, and before the first sample the previous copy is unknown. So a change to or
from unknown stamps all four, and a session whose first sample reads unknown keeps its creation
instant. Example: a response with input 10 and output 5, then one with input 20 and output 5.
`turnInputTokens` is stamped, `turnOutputTokens` keeps its instant, `$turnTotalTokens`'s changed-at
moves to the input's, and `$timed(turnOutputTokens, 5)` does not show again.

*Alternatives weighed.* A fifth instant for the sum: a second copy of a derived fact, and it could
disagree with the four it adds. Reusing the session totals' instants: the two figures move on
different turns, so a timed piece would show the wrong instant (`michael-orientation.md` S4; ADR
0027).

### D9. The store's boundary counts over Jefferson's shared variables, not the shipped defaults

Carried from the council, not reopened here: a datum enters the store when a variable shows it or
derives from it, and leaves when none does (`michael-council-rulings.md` M1, M2). The turn reading is
the first datum no shipped default names, so the older wording would have forced an instrument nobody
asked for. The rule's home is the living requirement, which this change modifies and which keeps its
old scenario name for the case that name describes.

*Why this needs no ADR:* nothing is retired silently — the requirement keeps its title, its old
scenario keeps its name and narrows to what that name says, a new scenario carries the variables
rule, and the body cites its source. The reason is Joel's 2026-11-30 model of variables, already
recorded in the archive.

### D10. One ADR records what a turn figure counts

`docs/adr/NNNN-what-a-turn-figure-counts.md`, NNNN being the next free number when the docs pass
writes it, records the choice this design settles: a turn figure is the main model's one response,
so it leaves out what the turn's tools spend, and it is held rather than blanked while the next
response is still arriving. It names the alternative the council weighed — the response plus what
its tool calls report — and the two reasons that ruled it out: the figure would keep rising while
tools run, and a background fleet's tokens would land on the later turn that waits for them
(`michael-orientation.md` §4).

*Why an ADR and not a second spec sentence:* the choice is between alternatives and outlives this
change, so it belongs in the decision record; the datum's meaning stays in `session-data-store`, and
`ARCHITECTURE.md` gets the shape (`AGENTS.md`, "Where decisions live"). *Why not one ADR per
decision:* the store's boundary is already a living requirement with its source in its body, and the
placement, type and comparison decisions are mechanism, which the code and this design carry.

## Risks / Trade-offs

- **A turn that starts a subagent fleet** → `$totalTokens` jumps by roughly 3M while
  `$turnTotalTokens` shows the main model's ~60k. Intended (`owner-rulings.md` R5). Mitigation: the
  ADR records the divergence and why no split is offered, and the live check's third observation
  makes it visible to Joel before the archive.
- **A prompt's second turn, with tools still running** → the figure still shows the previous
  response's counts, so it looks stale. Intended (`michael-orientation.md` S1), and pinned by the
  added scenario "Between two turns". Mitigation: a figure that reset at `turn_start` was rejected
  because one prompt runs many turns and the instrument would flicker (`michael-orientation.md` T2).
- **A session's first prompt fails** → pi appends an all-zero response, the totals do not move, and
  the datum goes unknown to zeros. Without the widened comparison, no repaint is requested.
  Mitigation: the comparison covers it (D6) and two added scenarios pin it
  (`michael-council-rulings.md` M4).
- **A turn whose persisted assistant message id pi cannot resolve** → pi skips extension `turn_end`,
  so the store repaints at the next invalidation rather than at that boundary. The value read is
  never stale, because it is derived from the persisted messages at sample time. Accepted: the
  alternative, a pushed figure, would be stale for good on that path (`research-chidi.md` §1).
- **A required field breaks every hand-built `Readings` literal** → `pnpm typecheck` fails across
  the eight files under `tests/` that build one today. Mitigation: the boundary names the files known
  today, and the rest is whatever typecheck reports, never a list copied by hand
  (`michael-council-rulings.md` M14; `michael-orientation.md` T10).
- **Four instant names inserted mid-list shift index-keyed expectations** → `cost` moves from 16,000
  to 20,000 and `notice` from 17,000 to 21,000 in `tests/configuration.test.ts`. Mitigation: the
  boundary names that test, so the shift reads as arithmetic rather than a regression
  (`michael-council-rulings.md` M13).
- **A requirement body that grows past 500 characters** → `--strict` fails on the change, and
  `validate --all --strict` fails on the living spec once archived. Mitigation: every body this
  change writes was measured in a temporary copy (`michael-council-rulings.md` M1, M5, M10, M12); a
  later amendment re-measures.
- **A format naming `$totalTokens` and `$turnTotalTokens` together** → before the first response the
  whole instrument renders nothing, label included. Ruled, not a defect (`michael-council-rulings.md`
  M16; ADR 0020). Mitigation: the live check's first observation shows it to Joel, and a user who
  wants the session total always visible puts it in its own instrument.
- **A provider whose `usage.totalTokens` excludes cache counts** → a turn total read from that field
  would not equal the four figures beside it. Mitigation: the sum is the four counts (D4).

## Migration Plan

**Nothing is deployed, migrated or rewritten.** Jefferson reads pi's persisted session records and
keeps no state of its own across sessions, so there is no data step, no configuration step and no
provider step. The work lands as one pull request on `turn-token-variables`, branched off `main` at
the 0.19.0 release.

**The order, on `turn-token-variables` before the merge.** Every push to `main` publishes to npm
under `latest` (`.github/workflows/release.yml` runs on a push to `main` and ends in `pnpm publish
--tag latest`), so every step Joel must see runs on the branch first
(`~/.pi/agent/skills/conductor-janet/references/implementation.md` step 6;
`references/review.md` steps 3-5):

1. **The docs pass**, after Michael's implementation gate and before Validate, brings the project
   documentation into line by working through the checklist in Module & File Placement
   (`michael-council-rulings.md` M15).
2. **Joel's live check**, after Michael's Validate approval and before the archive. `tasks.md`
   carries it as one task marked Joel's, which the coder never ticks, and which points here for the
   setup and the four observations below rather than restating them (implementation-readiness
   standard §3). Check out `turn-token-variables` in `~/Projects/pi-jefferson`: his pi loads
   Jefferson from there, because his settings list `../../Projects/pi-jefferson` and pi resolves
   that local path from the settings file that contains it (pi `docs/packages.md:40`). Make a
   directory with `mktemp -d` and write this document to its `.pi/pi-jefferson.json`:

   ```json
   {
     "rows": [[{ "instrument": "turn" }]],
     "instruments": {
       "turn": { "label": "Tokens:", "format": "$totalTokens|group · $turnTotalTokens|group" }
     }
   }
   ```

   Start `pi -a` there. `-a` trusts that directory's files for the run, so Jefferson reads this
   document alone, and `~/.pi/agent/pi-jefferson.json` is neither read nor edited. That keeps Joel's
   2026-11-06 ruling, in his words "the current @~/.pi/agent/pi-jefferson.json is my preferred setup
   so let's be certain to restore it after we validate the functionality"
   (`openspec/changes/archive/2026-11-06-default-thinking-instrument/owner-rulings.md:37-39`),
   because Jefferson reads a trusted project's document in place of the agent's
   (`extensions/jefferson/configuration.ts:912-913`). Later changes record a method beside it, "a
   check that needs a configuration uses a scratch agent directory"
   (`openspec/changes/archive/2026-11-07-label-gap/owner-rulings.md:25`), and
   `michael-council-rulings.md` M17 repeats it; neither is his wording, and this check replaces that
   method for the reason below. A scratch agent directory would need a copy of Joel's credentials,
   and a copy of his settings with the package path rewritten absolute, because pi resolves a
   relative path from the settings file that holds it; this check needs neither copy. Four things
   to watch:
   1. In a new session before the first response, the instrument renders nothing, label included.
   2. After a first prompt that calls no tool, the two figures read the same number, because the
      session holds one response, and `/session`'s Tokens Total reads it too, because pi sums the
      same four counts. Read them promptly. pi's cache warm can append a `usage` record before the
      prompt cache's lifetime ends, at nine-tenths of it or ten seconds short of it, whichever
      comes first, counted from the request (pi 1.4.0 `dist/core/cache-warmer.js:15-20`,
      `getCacheWarmingDelayMs`, the same in 1.7.0, Joel's installed pi
      (`~/.pi/agent/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/bundle/chunks/chunk-4RDFYA35.js`,
      `getCacheWarmingDelayMs`)). Once it runs, the session figures exceed the
      turn's, as `owner-rulings.md` R5 intends.
   3. In a turn that starts subagents, `$totalTokens` jumps while `$turnTotalTokens` stays near the
      main model's count (`owner-rulings.md` R5).
   4. `/jefferson` lists the five lines between `$totalTokens` and `$cost`, with their current text.
   `/jefferson` is the triage route and needs no change, and no log is added: the read stays
   synchronous and total, and the change adds no new seam for a log to hang on
   (`michael-council-rulings.md` M17).
3. **The archive**, once Joel has reported what he saw, as `proposal.md` says: `openspec archive`
   merges the two delta specs into the living specs and moves the change into the archive, on the
   branch, so it reaches `main` inside the same pull request.
4. **The label.** Before it merges, the pull request carries `release:minor`. The release workflow
   takes the bump from the pull request's labels and releases an unlabelled one as a patch
   (`release.yml`, step "Work out the bump"), and five new variables are a feature, as each of pull
   requests #22 to #29 was labelled `release:minor`.

**After the merge, nothing remains:** the push to `main` publishes the release, and no hand-off is
left for Joel.

**Rollback.** Rolling back means installing an earlier Jefferson; nothing on disk is migrated, so
there is nothing to undo. Under an earlier version, a document that names a turn variable is rejected
with a warning naming the instrument and the variable, and the default row renders; the five names
disappear from `/jefferson`; the session totals and every name that existed before this change behave
as they do on `main` (`michael-council-rulings.md` M18; `statusline` "Jefferson's variables are the
bare names", its scenario "A retired name"). No session file, configuration file or provider
declaration is touched by any step of this change, in either direction.

## Open Questions

- **Does the footer repaint during a long tool call, before `turn_end`?** Unchecked live; the
  guaranteed repaint is `turn_end`, which is what the session totals rely on today
  (`michael-orientation.md`, "What this pass did not check"). Deferrable: no scenario, task or
  approach depends on it, and every observation in the live check is read before the session's first
  response or after a turn boundary, never during a tool call.
- **Did any pi release before 1.4.0 write a partial usage object?** Unchecked
  (`michael-council-rulings.md` M6). Deferrable: no writer in the pinned version does, and this
  change adds no rule for partial counts either way.
