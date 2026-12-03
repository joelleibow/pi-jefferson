# Proposal

## Why

Joel asked whether Jefferson has all the numbers pi's `/session` report shows, and eleven of them are
missing (`owner-rulings.md` R1). A user watching a long session can read the message counts, pi's
Input line, the Uncached and cached figures and the Cache Re-billed line in pi's report, but cannot put
any of them in a row.

## What Changes

- Eleven names join Jefferson's shared set, each of which an instrument's format may place
  (`owner-rulings.md` R4): `$totalMessages`, `$userMessages`, `$assistantMessages`, `$toolCalls`,
  `$toolResults`, `$promptTokens`, `$uncachedTokens`, `$cachedPercent`, `$rebilledCost`,
  `$rebilledTokens`, `$cacheMisses`.
- The numbers are pi's, by pi's own rules, over the whole session file in append order across every
  branch — the same sources Jefferson's token and cost totals already sum, so the figures agree with
  the ones beside them (`research-chidi.md` Q1–Q3; `michael-orientation.md` S1).
- Three of the eleven are arithmetic over the token totals Jefferson already holds: pi's Input
  (`$promptTokens`), Uncached (`$uncachedTokens`) and the cached percentage (`$cachedPercent`). They
  add no store data (`michael-orientation.md` S3).
- The other eight — five message counts and three re-billed figures — become store data, taken from
  the one entry scan the totals use, under the same key, with no new subscription
  (`michael-orientation.md` S4).
- `$inputTokens` keeps its meaning, the input category on its own. pi's Input is the new
  `$promptTokens`, so no configuration file that names `$inputTokens` today starts showing a number
  thousands of times larger without saying so (`owner-rulings.md` R4, option A;
  `michael-orientation.md` T8).
- The session's re-billing counts every miss pi's own rule names, and that rule becomes a requirement
  of its own in the store's spec — pi's noise floor, its resets at a compaction and a branch summary,
  its cache-warm predecessor and its price — which the notice's requirement and the figures'
  requirement cite rather than restate. The re-billing has no display gate and no skip of aborted and
  errored responses, so `$cacheMisses` can be larger than the number of cache-miss notices a user
  saw — as pi's report and pi's transcript already differ (`michael-orientation.md` T2;
  `research-chidi.md` Q4).
- The cache-miss rule keeps one copy, in one home under `data/`, and the notice and the store share
  its one walk over the entries through the two functions that home exports (`design.md` D2). The
  notice keeps the display gate, the stop-reason skip and the one slot it has today, and it takes its
  previous request from the entries as they stand at `message_end`, never from the store's cached
  scan, so a cache-warm entry with no render since cannot make it measure the wrong turn
  (`michael-orientation.md` S5, §2, T1).
- Jefferson's copy departs from pi in one place, deliberately: an assistant message carrying no usage
  counts no miss and leaves the previous request as it was, where pi's own scan throws
  (`michael-council-rulings.md`, the usage-less ruling).
- **Not in this change:** a variable for the session file, the session id or cache warming
  (`owner-rulings.md` R2); pi's per-model cost breakdown, which is a list rather than one value and
  which R1 never named; a new instrument, or a change to any default or to the `/jefferson`
  command's layout and code — it lists the new names as it lists every variable
  (`owner-rulings.md` R3; `michael-orientation.md` S12).
- **BREAKING:** none. No existing name changes meaning, and every shipped instrument keeps its
  defaults.

## Capabilities

### New Capabilities

None. This change adds no capability the extension does not already have.

### Modified Capabilities

- `session-data-store`: the store gains the session's message counts and its cache re-billing, and
  pi's miss rule becomes a requirement of its own beside the notice's. The requirements that list the
  entry scan's output name it once, as every datum the scan yields, so the next datum reopens none of
  them (`michael-orientation.md` S4, S13, T11).
- `statusline`: the shared set gains the eleven names, and the requirement that gives each variable
  becomes the one home of whether it carries a number, so the number table retires
  (`michael-ruling-variable-table.md`).
- `extension-source-layout`: the three re-billed figures are one datum group, and its tokens are a
  compact count, so a third datum file shares that formatter and “the count formatter two of them
  share” goes false (`michael-council-rulings.md`, the layout ruling), and the source-tree listing
  names shared formatters where it named `compact-count.ts`. This change writes that delta.

## Impact

- **The store and the feed.** The counts and the re-billing become store data, and the scan needs a
  cache-read rate for each past miss's own provider and model, so the one lookup the notice builds
  today becomes one reader both use (`michael-orientation.md` S4, S6, T3).
- **The notice.** Its copy of pi's scan becomes the copy both readers use; the miss rule's home
  carries a `shortcut:` pin of its own, and `data/notice.ts` keeps its pin for the rules it still
  copies (`michael-orientation.md` S5, T1).
- **Tests.** The files and lines this change edits outside the delta — the code comments, the test
  lists, the registration test's `names` and `numbered` lists (`tests/registration.test.ts:3121-3140`)
  and every site that builds `Readings` or calls `createSessionDataStore` — are in
  `michael-ruling-variable-table.md`'s “Edits outside the delta” table, `michael-orientation.md` T10
  for the hand-built `Readings`, and `michael-council-rulings.md` ruling 16(g) for the
  `createSessionDataStore` sites, by file and line. The tasks take each site from there rather than
  from a count here. The registration test's two lists gain the eleven names as tasks of their own,
  and the configuration test's instants and its name count go false with eleven new names
  (`michael-orientation.md` T9).
- **Docs, in the docs pass after Michael approves.** `docs/instruments.md` must word `$inputTokens`
  and `$promptTokens` apart (`michael-orientation.md` T8), and the live counts ("twenty-two",
  "Fourteen… the other eight") go false in `docs/instruments.md`, `docs/extension-authors.md`,
  `docs/formats.md:24` and `:35`, and `extensions/jefferson/shipped.ts`; each count is removed rather
  than updated (`michael-council-rulings.md`, the proposal-gaps ruling; `michael-orientation.md` T9).
  `AGENTS.md:44` ("`data/notice.ts` copies pi's rule") goes on the same list, because the miss rule
  moves to `data/cache-stats.ts` (`design.md` D1).
- **`openspec/specs/extension-source-layout/spec.md`.** The re-billed figures' tokens are a compact
  count in a datum group of their own, so this change writes that spec's delta: “the count formatter
  two of them share” becomes the text formatters the datum groups share
  (`michael-council-rulings.md`, the layout ruling). The design adds
  `components/variables/number-text.ts`, so the delta also modifies “The source tree has the ruled
  homes”: its listing names shared formatters where it named `compact-count.ts`.
- **Untouched.** The pi pin stays 1.4.0, and nothing this change reads differs in 1.7.0
  (`research-chidi.md` Q6). The provider contract and its export stay. taiknr publishes none of these
  numbers (`research-eleanor.md` Q7). `number-format.ts`'s pinned strings are not involved, because
  the new texts use the compact count and the fixed-decimal forms (`michael-orientation.md` S7).
- **Left to the design.** The store's reading shapes and names, the file under `data/` holding pi's
  rule, the order of the new names and the home of each shared text formatter. `design.md` settles
  them in D4, D1, D9 and D7.
- **Live check.** Nothing is done until Joel has watched it work on the real thing (workspace
  `AGENTS.md`).
