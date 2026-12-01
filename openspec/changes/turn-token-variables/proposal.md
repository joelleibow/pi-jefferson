# Proposal

## Why

Every token variable Jefferson ships is a session total: `$totalTokens` and its four siblings sum
every usage-bearing entry in the session, so nothing shows what the turn just run spent. Joel asked
for a turn version of each of the five (`owner-rulings.md` R1), and `number-modifiers` (0.19.0) has
just landed the number handling those figures need.

## What Changes

- **Five new shared variables**, under exactly the names Joel gave: `$turnInputTokens`,
  `$turnOutputTokens`, `$turnCacheReadTokens`, `$turnCacheWriteTokens`, `$turnTotalTokens`
  (`owner-rulings.md` R1). Each counts, for the latest response, the category its session total
  counts, and `$turnTotalTokens` sums the other four.
- **A turn is pi's turn**: one assistant response and the tool calls it makes (`owner-rulings.md`
  R2; `research-chidi.md` §1). One prompt usually runs many turns.
- **A turn counts the main model's response alone**, never usage a tool reports
  (`owner-rulings.md` R5). The session totals keep counting both, and also count every earlier
  response and the usage that tool results, cache warms, compactions and branch summaries carry. A
  turn counts none of them (`session-data-store`'s “The store holds the latest response's usage”).
- **The store gains the turn reading** beside its session totals: the latest response's usage, held
  until a later response replaces it (`michael-orientation.md` S1, S2).
- **The turn-boundary repaint comparison widens** to cover the turn reading, so a response that
  reports all-zero usage still repaints (`michael-orientation.md` T3).
- **"The store holds the data its instruments display" counts over Jefferson's shared variables**
  instead of the shipped instruments' defaults, because any instrument may name a turn variable and
  no shipped default does (`michael-orientation.md` T5; the 2026-11-30 ruling that any instrument may
  name any variable, newer than the 2026-11-03 rule it amends).
- **The number table's requirement loses the count in its title** and gains the five names, so one
  fact keeps one home (`michael-orientation.md` T4, S9).
- **Deliberately not done:** no turn cost (`michael-orientation.md` T7), no new instrument and no
  change to the tokens instrument's default (`owner-rulings.md` R1), no provider or contract change,
  no taiknr change and no change to how its own turn figure is computed (`owner-rulings.md` R3,
  R5), no new host subscription (`michael-orientation.md` S5), and no split of a turn's figure by
  model or by tool.

No name a format may write today changes and no configuration key changes, so nothing breaks on
upgrade.

## Capabilities

### New Capabilities

None: this change adds and amends requirements of two capabilities that already exist.

### Modified Capabilities

- `session-data-store`: adds the latest response's usage as a datum the store holds, widens the
  turn-boundary repaint comparison to cover it, counts "the data its instruments display" over
  Jefferson's shared variables, and names the latest response's usage in the freshness and
  scan-once requirements.
- `statusline`: adds the five turn variables as one requirement, and the table of which variables
  carry a number loses the count in its title and gains the five names; the two requirements that
  cite that table by title are amended to cite it.

## Impact

- **Code:** the store's readings and instants, its usage scan and its repaint comparison, and the
  shared set's token variables, where the five names join the five session totals
  (`michael-orientation.md` S7, T11). The registrations, `/jefferson`'s report and the test fixtures
  that pin the set's names and counts move with them.
- **`/jefferson`:** the five turn lines appear in set order and nothing else in the report changes
  (`number-modifiers` NM-R14; `michael-orientation.md` S4).
- **Code prose this change makes false:** the header of `components/variables/tokens.ts`, the
  "seventeen names" in `shipped.ts`, `cost.ts`'s citation of the retired table title, and the test
  titles and messages that count the set (`michael-orientation.md` T4, T12). Comments and test
  strings are code, so implementation tasks carry them.
- **Markdown this change makes false:** the checklist in `design.md`'s Module & File Placement. The
  docs pass brings these into line after the implementation is approved; documentation never blocks
  the change.
- **Dependencies, providers, taiknr:** unchanged.
- **Live check:** nothing is done until Joel has watched the row work on the real thing, so the
  archive waits for his observation (workspace `AGENTS.md`).
